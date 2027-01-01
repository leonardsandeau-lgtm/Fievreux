/* La liaison directe entre deux ordinateurs. Aucun serveur ne voit la partie : les deux navigateurs se parlent après l'échange de deux codes.
   Le premier code dit où se trouve l'hôte, le second où se trouve l'invité. */
const STUN = [{ urls: "stun:stun.l.google.com:19302" }],
  b64 = (s) =>
    btoa(unescape(encodeURIComponent(s)))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, ""),
  deb = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
const attends = (ms) => new Promise((r) => setTimeout(r, ms)),
  un = (s, r) => (s.match(r) || [])[1] || "";
/* tout ce qui compte dans une description : identifiants, empreinte de chiffrement, adresses */
const resume = (d, qui) => {
  const s = d.sdp,
    C = [...s.matchAll(/a=candidate:\S+ 1 udp (\d+) (\S+) (\d+) typ (host|srflx)/gi)].map(
      (m) => m[4][0] + m[2] + "/" + m[3],
    );
  return (
    qui +
    b64(
      [
        un(s, /a=ice-ufrag:(\S+)/),
        un(s, /a=ice-pwd:(\S+)/),
        b64Hex(un(s, /a=fingerprint:sha-256 (\S+)/)),
        [...new Set(C)].join(";"),
      ].join("|"),
    )
  );
};
const b64Hex = (h) => btoa(String.fromCharCode(...h.split(":").map((z) => parseInt(z, 16)))),
  hex = (b) => [...atob(b)].map((c) => c.charCodeAt(0).toString(16).padStart(2, "0").toUpperCase()).join(":");
const deplie = (code) => {
  const c = code.replace(/\s+/g, ""),
    qui = c[0];
  const [u, p, f, L] = deb(c.slice(1)).split("|");
  if (!L || !"HI".includes(qui)) throw 0;
  return {
    qui,
    d: {
      type: qui == "H" ? "offer" : "answer",
      sdp: [
        "v=0",
        "o=- 1 2 IN IP4 127.0.0.1",
        "s=-",
        "t=0 0",
        "a=group:BUNDLE 0",
        "m=application 9 UDP/DTLS/SCTP webrtc-datachannel",
        "c=IN IP4 0.0.0.0",
        "a=ice-ufrag:" + u,
        "a=ice-pwd:" + p,
        "a=fingerprint:sha-256 " + hex(f),
        "a=setup:" + (qui == "H" ? "actpass" : "active"),
        "a=mid:0",
        "a=sctp-port:5000",
        "a=max-message-size:262144",
        ...L.split(";").map((z, i) => {
          const [a, o] = z.slice(1).split("/");
          return `a=candidate:${i + 1} 1 udp ${z[0] == "h" ? 2113937151 - i : 1677729535 - i} ${a} ${o} typ ${z[0] == "h" ? "host" : "srflx raddr 0.0.0.0 rport 0"}`;
        }),
        "a=end-of-candidates",
        "",
      ].join("\r\n"),
    },
  };
};
/* recu(objet) : un message de l'autre. etat(nom) : "attente", "cherche", "ouvert", "coupe", "echec" */
export function lien({ recu, etat }) {
  let pc = null,
    ch = null,
    E0 = "",
    t0 = 0,
    alive = 0,
    tic = 0,
    vu = 0;
  const dis = (e) => {
    if (e != E0) {
      E0 = e;
      etat(e);
    }
  };
  const branche = (c) => {
    ch = c;
    c.onopen = () => {
      vu = Date.now();
      dis("ouvert");
      clearInterval(tic);
      tic = setInterval(() => {
        if (c.readyState == "open") {
          c.send('{"k":"!"}');
          if (Date.now() - vu > 9000) dis("coupe");
        } else dis("coupe");
      }, 2000);
    };
    c.onmessage = (e) => {
      vu = Date.now();
      if (E0 == "coupe" && c.readyState == "open") dis("ouvert");
      let m;
      try {
        m = JSON.parse(e.data);
      } catch {
        return;
      }
      if (m.k != "!") recu(m);
    };
    c.onclose = () => {
      if (ch == c && (E0 == "ouvert" || E0 == "coupe")) dis("coupe");
    };
  };
  const neuf = () => {
    ferme();
    pc = new RTCPeerConnection({ iceServers: STUN });
    const p = pc;
    p.onconnectionstatechange = () => {
      if (p != pc) return;
      if (p.connectionState == "failed" && E0 != "ouvert" && E0 != "coupe" && t0 && Date.now() - t0 > 25000)
        dis("echec");
    };
    return p;
  };
  /* on attend les adresses, trois secondes au plus */
  const pret = (p) =>
    p.iceGatheringState == "complete"
      ? 0
      : Promise.race([
          new Promise((r) =>
            p.addEventListener("icegatheringstatechange", () => p.iceGatheringState == "complete" && r()),
          ),
          attends(3000),
        ]);
  const guette = () => {
    t0 = Date.now();
    const p = pc;
    setTimeout(() => {
      if (p == pc && E0 == "cherche") dis("echec");
    }, 30000);
  };
  function ferme() {
    clearInterval(tic);
    const p = pc,
      c = ch;
    pc = ch = null;
    E0 = "";
    try {
      c?.close();
      p?.close();
    } catch {}
  }
  return {
    /* l'hôte : rend le premier code */
    async invite() {
      const p = neuf();
      branche(p.createDataChannel("jeu"));
      await p.setLocalDescription(await p.createOffer());
      await pret(p);
      dis("attente");
      return resume(p.localDescription, "H");
    },
    /* l'invité : lit le premier code, rend le second */
    async rejoint(code) {
      const x = deplie(code);
      if (x.qui != "H") throw "autre";
      const p = neuf();
      p.ondatachannel = (e) => branche(e.channel);
      await p.setRemoteDescription(x.d);
      await p.setLocalDescription(await p.createAnswer());
      await pret(p);
      dis("attente");
      return resume(p.localDescription, "I");
    },
    /* l'hôte : lit le second code */
    async accepte(code) {
      const x = deplie(code);
      if (x.qui != "I") throw "autre";
      await pc.setRemoteDescription(x.d);
      dis("cherche");
      guette();
    },
    envoie(m) {
      if (ch?.readyState != "open") return 0;
      ch.send(JSON.stringify(m));
      return 1;
    },
    ouvert: () => ch?.readyState == "open" && E0 == "ouvert",
    /* ce qui attend encore de partir, en octets */ charge: () => ch?.bufferedAmount || 0,
    ferme,
    /* pour comprendre un échec */
    async detail() {
      if (!pc) return "";
      const L = [];
      (await pc.getStats()).forEach((s) => {
        if (s.type == "candidate-pair") L.push(s.state);
        if (s.type == "local-candidate") L.push("ici:" + s.candidateType);
        if (s.type == "remote-candidate") L.push("autre:" + s.candidateType);
      });
      return pc.iceConnectionState + " / " + L.join(" ");
    },
  };
}
/* si les adresses cachées ne se trouvent pas, l'autorisation du micro fait donner les vraies adresses. Rien n'est écouté : on coupe aussitôt */
export async function adresses() {
  const s = await navigator.mediaDevices.getUserMedia({ audio: true });
  return () => s.getTracks().forEach((t) => t.stop());
}

/* Quatorze situations de plus pour la partie à deux, inventées et plausibles. Chacune a sa règle : bien commun, enchère cachée, bluff, rendez-vous à deviner, prise de risque, rôles à se répartir.
   Même forme que dans rivaux.js. film : trois plans, puis celui de la réponse. Montants et effets : réglages du jeu. */
import { FILMS } from "./films.js";
import { suite } from "./situations2.js";
export const nouvelles = ({ paye, usa, soi, tut, fat, faute, points, prive, L, H, D, e0 }) => {
  const S = {
    echelle: {
      t: "La grande échelle est en panne",
      txt: () =>
        "L'échelle des pompiers du port a trente ans et ne descend plus. Une neuve coûte 200 000 €, à partager entre ceux qui voudront bien.",
      c: [
        ["Payer sa part", "100 000 €. Si l'autre paie aussi, les pompiers ne l'oublieront pas."],
        ["Prêter seulement un mécanicien", "15 000 €. L'ancienne échelle tiendra peut-être."],
        ["Dire que c'est à l'autre de payer", "Gratuit. Si personne ne paie, tout le port le saura."],
      ],
      film: {
        n: "Une échelle bloquée",
        f: [
          ["rue", ["pompier"], "echelle", "Elle ne descend plus."],
          ["caserne", ["capitaine", "pompiere"], "cle", "Trente ans de service."],
          ["reunion", ["@a", "capitaine"], "", "Il manque deux cent mille."],
        ],
        fin: ["caserne", ["pompiere"], "camionr", "On fait avec."],
      },
      res(E, a, b) {
        if (a == 0) {
          paye(E, 100);
          if (b == 0) {
            usa(E, 7);
            soi(E, 3);
            points(E, 1);
            return "L'échelle neuve porte vos deux noms. Les pompiers l'ont essayée devant vos fenêtres. Un point d'influence chacun.";
          }
          usa(E, 5);
          return `Vous avez payé votre part, seul. La mairie complète, et ne cite que vous. ${L(E)} regarde le plafond.`;
        }
        if (b == 0) {
          usa(E, a == 1 ? 1 : -4);
          return a == 1
            ? `${L(E)} a payé. Votre mécanicien a serré le dernier boulon.`
            : `${L(E)} a payé. Le discours du capitaine a duré vingt minutes. Votre nom n'y était pas.`;
        }
        if (a == 1) {
          paye(E, 15);
          usa(E, 2);
          return "Le mécanicien a réparé l'ancienne échelle. Elle descend, lentement, en chantant.";
        }
        usa(E, -4);
        return "Personne n'a payé assez. L'échelle reste dressée au milieu du port. Des touristes la photographient.";
      },
    },
    gateaux: {
      t: "La vente aux enchères de la caserne",
      txt: () =>
        "Les pompiers vendent un tour de grande échelle et le casque du capitaine. Chacun met son prix sous enveloppe. Le plus haut gagne, et paie.",
      c: [
        ["20 000 €", "Discret. Suffit si l'autre est radin."],
        ["60 000 €", "Raisonnable, et très visible."],
        ["120 000 €", "Vous aurez le casque. À quel prix."],
      ],
      film: {
        n: "Sous enveloppe",
        f: [
          ["caserne", ["capitaine"], "casquef", "Il a fait trois incendies."],
          ["caserne", ["pompiere", "@a"], "gateau", "Et un gâteau en prime."],
          ["bureau", ["@b"], "", "J'écris un gros chiffre ?"],
        ],
        fin: ["caserne", ["capitaine", "pompier"], "casquef", "Adjugé."],
      },
      res(E, a, b) {
        const P = [20, 60, 120];
        if (b < 0 || a > b) {
          paye(E, P[a]);
          soi(E, 4);
          usa(E, 2);
          points(E, 1);
          return `Vous l'emportez avec ${e0(P[a])}. ${b < 0 ? "" : `${L(E)} avait écrit ${e0(P[b])}. `}Le casque trône à l'accueil. Un point d'influence.`;
        }
        if (a == b) {
          paye(E, P[a] / 2);
          soi(E, 2);
          return `Deux enveloppes identiques : ${e0(P[a])}. Le casque passera six mois chez chacun, et la somme est coupée en deux.`;
        }
        return `${L(E)} avait écrit ${e0(P[b])}. Il porte le casque en réunion.`;
      },
    },
    cles: {
      t: "Qui a perdu les clés du SAMU ?",
      txt: () =>
        "Une ambulance est restée devant la mairie toute la nuit, clés envolées. La dernière réunion rassemblait vos deux équipes. Le préfet veut un nom.",
      c: [
        ["Dire que c'est peut-être vous", "Confiance de l'ARS −2, mais l'honnêteté se remarque."],
        ["Ne rien dire", "Gratuit, si l'autre se tait aussi."],
        [
          "Désigner l'autre hôpital",
          "S'il se tait, il est seul coupable. S'il vous désigne aussi, tout le monde perd.",
        ],
      ],
      film: {
        n: "Les clés ont disparu",
        f: [
          ["rue", ["regulateur"], "clef", "Je les avais dans la main."],
          ["ambulance", ["pompier", "regulatrice"], "", "Fouillez vos poches."],
          ["reunion", ["inspecteur"], "tel", "Le préfet attend."],
        ],
        fin: ["rue", ["pompiere"], "clef", "Dans la boîte à gants."],
      },
      res(E, a, b) {
        if (a == 0) {
          tut(E, -2);
          usa(E, b == 0 ? 5 : 4);
          return b == 2
            ? `Vous vous dénoncez, et ${L(E)} vous dénonce aussi. Le préfet trouve l'un des deux très élégant.`
            : "Les clés étaient dans la boîte à gants. Le préfet cite votre franchise dans une circulaire.";
        }
        if (a == 1) {
          if (b == 2) {
            tut(E, -5);
            return `${L(E)} vous a désigné. Votre silence a servi de preuve.`;
          }
          return b == 0
            ? `${L(E)} s'est dénoncé. Vous avez hoché la tête avec gravité.`
            : "Tout le monde se tait. Les clés étaient dans la boîte à gants. L'affaire est classée.";
        }
        if (b == 2) {
          tut(E, -4);
          faute(E, 1);
          return "Vous vous êtes désignés l'un l'autre, dans le même courriel, à la même minute. Le préfet a imprimé les deux.";
        }
        if (b == 0) {
          usa(E, -3);
          return `${L(E)} s'était déjà dénoncé. Votre courrier est arrivé après. Il est affiché à la préfecture.`;
        }
        tut(E, 3);
        return `${H(E)} porte le chapeau. Les clés étaient dans la boîte à gants, mais personne ne l'a demandé.`;
      },
    },
    naufrages: {
      t: "Le ferry reste à quai, avec 80 passagers",
      txt: () =>
        "La mer est trop forte. Personne n'est blessé, tout le monde a froid, et un orchestre de mariage est à bord.",
      c: [
        ["Ouvrir la cafétéria toute la nuit", "45 000 €. Confiance des habitants +5."],
        ["Proposer la moitié des places", "25 000 €. Parfait si l'autre fait pareil."],
        ["Indiquer poliment l'autre hôpital", "Gratuit. Il les aura tous, sauf s'il fait comme vous."],
      ],
      film: {
        n: "Quatre-vingts couvertures",
        f: [
          ["terrasse", ["@a", "@v"], "", "On dort où ?"],
          ["cuisine", ["cuisinier"], "chariot", "J'ai de la soupe pour douze."],
          ["nuit", ["@b", "ide"], "note", "Au moins, il y a la musique."],
        ],
        fin: ["cuisine", ["cuisinier", "@v"], "chariot", "Encore un bol."],
      },
      res(E, a, b) {
        if (a == 0) {
          paye(E, 45);
          usa(E, 5);
          if (b == 2) soi(E, 3);
          return b == 2
            ? `${L(E)} vous a envoyé les quatre-vingts, orchestre compris. La fête a duré jusqu'à 6 h. Vos équipes en parlent encore.`
            : "Soupe, couvertures et trompette. Quatre-vingts personnes racontent votre cafétéria dans tout le pays.";
        }
        if (a == 1) {
          paye(E, 25);
          usa(E, b == 1 ? 5 : 2);
          if (b == 1) tut(E, 3);
          return b == 1
            ? "Quarante chacun, au passager près. L'orchestre a été coupé en deux : les cuivres chez vous."
            : b == 0
              ? `${L(E)} avait ouvert toute sa cafétéria. Vos quarante places ont servi à quarante valises.`
              : `${L(E)} vous a envoyé tout le monde. Quarante personnes ont dormi debout, avec dignité.`;
        }
        if (b == 2) {
          usa(E, -6);
          return "Vous vous êtes renvoyé les passagers toute la nuit. Ils ont fait onze fois le tour du port. L'orchestre jouait en marchant.";
        }
        return `${H(E)} les accueille. Une passagère a noté votre nom, et l'a souligné.`;
      },
    },
    mariage: {
      t: "Un mariage entre les deux maisons",
      txt: (E) =>
        `Une infirmière de chez vous épouse un pompier volontaire qui travaille chez ${L(E)}. Ils veulent les deux équipes. Il faut deviner la même date que l'autre, sans se parler.`,
      c: [
        ["Le samedi", "Tout le monde y pense. Donc peut-être personne."],
        ["Le dimanche", "Moins cher, plus calme."],
        ["Le mardi à 15 h", "Personne n'oserait. Sauf peut-être lui."],
      ],
      film: {
        n: "Oui, mais quand ?",
        f: [
          ["caserne", ["pompier"], "bouquet", "Elle a dit oui."],
          ["couloir", ["ide", "ide2"], "calendrier", "Quel jour ?"],
          ["bureau", ["@a"], "calendrier", "Il faut deviner."],
        ],
        fin: ["parvis", ["ide", "pompier"], "bouquet", "Vive nous."],
      },
      res(E, a, b) {
        const J = ["samedi", "dimanche", "mardi"];
        if (a == b) {
          soi(E, a == 2 ? 8 : 6);
          usa(E, 2);
          points(E, a == 2 ? 2 : 1);
          return a == 2
            ? "Mardi, 15 h. Vous y avez pensé tous les deux. C'est inquiétant, et magnifique. Deux points d'influence chacun."
            : `Tout le monde est libre le même ${J[a]}. Le camion des pompiers ouvrait le cortège. Un point d'influence chacun.`;
        }
        soi(E, 1);
        fat(E, 2, 10);
        return b < 0
          ? "L'autre hôpital n'a pas répondu. Le mariage a eu lieu avec une moitié de gâteau."
          : `Vous aviez libéré le ${J[a]}, et ${L(E)} le ${J[b]}. Les mariés ont fait deux fêtes. Ils sont fatigués, et ravis.`;
      },
    },
    record: {
      t: "Le record du monde du plus long pansement",
      txt: () => "Un huissier vient mesurer. Le plus long gagne. S'il se déchire, il ne compte pas.",
      c: [
        ["400 mètres, bien serrés", "Ne casse jamais."],
        ["900 mètres", "Tient deux fois sur trois."],
        ["2 kilomètres, jusqu'au phare", "Tient une fois sur trois."],
      ],
      film: {
        n: "Encore un tour",
        f: [
          ["parvis", ["ide", "ide2"], "chrono", "On déroule."],
          ["rue", ["pompier"], "echelle", "Jusqu'au phare ?"],
          ["terrasse", ["inspecteur"], "chrono", "Je mesure tout."],
        ],
        fin: ["terrasse", ["ide"], "coupe", "Ça tient."],
      },
      v: (E, c) => {
        const p = prive(E, "re" + D(E).sin);
        return c == 0 ? 400 : c == 1 ? (p < 0.67 ? 900 : 0) : p < 0.34 ? 2000 : 0;
      },
      res(E, a, b, A, B, g, w) {
        if (!A)
          return `Le pansement a cédé ${a == 2 ? "à cent mètres du phare" : "dans le dernier virage"}. L'huissier a noté l'heure, puis le bruit.${B > 0 ? ` ${H(E)} gagne avec ${B} mètres.` : " En face aussi, tout a cassé. Il reste beaucoup de charpie."}`;
        if (w) {
          usa(E, 4);
          points(E, a == 2 ? 3 : a == 1 ? 2 : 1);
          return `${A.toLocaleString("fr")} mètres, homologués. ${B > 0 ? `${H(E)} s'arrête à ${B}.` : B == 0 ? "En face, il a cassé." : ""} ${a == 2 ? "Trois points" : a == 1 ? "Deux points" : "Un point"} d'influence.`;
        }
        return `${A} mètres. ${H(E)} fait ${B}. L'huissier vous serre la main, moins longtemps.`;
      },
    },
    radio: {
      t: "Le jeu de Radio-Port",
      txt: () =>
        "Chaque hôpital choisit une dotation pour ses équipes. Si vous demandez la même, l'animateur garde tout. Si vous demandez des sommes différentes, chacun reçoit la sienne.",
      c: [
        ["50 000 €", "Modeste, donc rarement choisi."],
        ["120 000 €", "Le milieu. Le piège, peut-être."],
        ["200 000 €", "Tout le monde le veut."],
      ],
      film: {
        n: "En direct",
        f: [
          ["regulation", ["@a"], "tel", "Vous êtes à l'antenne."],
          ["bureau", ["@b"], "tel", "Je réfléchis."],
          ["regulation", ["@a", "@b"], "chrono", "Plus que cinq secondes."],
        ],
        fin: ["regulation", ["@a"], "note", "Et maintenant, une chanson."],
      },
      res(E, a, b) {
        const P = [50, 120, 200];
        if (a == b)
          return `Vous avez tous les deux demandé ${e0(P[a])}. L'animateur rit pendant une minute entière, et garde l'argent.`;
        paye(E, -P[a]);
        return `${e0(P[a])} pour vous${b < 0 ? "" : `, ${e0(P[b])} pour ${H(E)}`}. L'animateur est un peu déçu.`;
      },
    },
    phare: {
      t: "Le phare s'est éteint",
      txt: () =>
        "Le gardien est grippé. Il faut quelqu'un pour tourner la lampe à la main jusqu'à l'aube, sinon l'hélicoptère et les bateaux ne passent plus.",
      c: [
        ["Envoyer une équipe", "Fatigue +4 pendant dix jours. Si l'autre y va aussi, la moitié."],
        ["Prêter un projecteur de bloc", "30 000 €. Il éclaire bien, mais par intermittence."],
        ["Attendre que l'autre y aille", "Gratuit. Si personne n'y va, la nuit sera longue."],
      ],
      film: {
        n: "Quelqu'un pour la lampe",
        f: [
          ["nuit", ["@v"], "", "Plus de lumière au phare."],
          ["regulation", ["regulatrice"], "tel", "L'hélico cherche la côte."],
          ["terrasse", ["@a", "pompier"], "cle", "On tourne à la main ?"],
        ],
        fin: ["nuit", ["pompier"], "", "Je vois la mer."],
      },
      res(E, a, b) {
        if (a == 0) {
          fat(E, b == 0 ? 2 : 4, 10);
          usa(E, b == 0 ? 4 : 6);
          if (b == 0) soi(E, 3);
          return b == 0
            ? "Deux équipes, un phare, un jeu de cartes. À l'aube, personne ne voulait redescendre."
            : `Votre équipe a tourné la lampe jusqu'à 6 h. Un cargo a klaxonné pour dire merci.`;
        }
        if (a == 1) {
          paye(E, 30);
          usa(E, b == 2 ? 3 : 2);
          return "Le projecteur clignotait. Trois bateaux ont répondu en morse. L'un d'eux racontait sa vie.";
        }
        if (b == 2) {
          usa(E, -5);
          tut(E, -3);
          return "Personne n'y est allé. L'hélicoptère s'est posé sur la plage, et un ferry a visité le mauvais port.";
        }
        return `${H(E)} s'en est occupé. La lumière balayait votre bureau toutes les dix secondes, comme un reproche.`;
      },
    },
    duvets: {
      t: "Neuf cents duvets, une seule adresse",
      txt: (E) =>
        `Un camion livre neuf cents duvets neufs. L'étiquette dit « Hôpital du port ». Vous êtes deux à porter ce nom, selon le chauffeur.`,
      c: [
        ["Proposer de partager", "70 000 € de literie chacun, si l'autre est d'accord."],
        ["Signer le premier", "Tout pour vous si l'autre veut partager. S'il signe aussi, le chauffeur repart."],
        ["Chercher le vrai destinataire", "Rien à gagner, sauf l'estime de la ville."],
      ],
      film: {
        n: "Signez ici",
        f: [
          ["parvis", ["facteur"], "chariot", "Neuf cents. Vous signez ?"],
          ["couloir", ["lingere", "@a"], "chariot", "Ils sont si doux."],
          ["rue", ["facteur"], "tel", "C'est lequel, l'hôpital ?"],
        ],
        fin: ["couloir", ["lingere"], "chariot", "Bien rangés."],
      },
      res(E, a, b) {
        if (b == 2 || a == 2) {
          if (a == 2) usa(E, 5);
          return a == 2
            ? "C'était pour l'auberge de jeunesse de la commune voisine. Elle vous a envoyé neuf cents mercis, sur une seule carte."
            : `${L(E)} a retrouvé le vrai destinataire. Le camion est reparti, vos bras sont restés tendus.`;
        }
        if (a == 1 && b == 1) {
          faute(E, 1);
          return "Deux signatures sur le même bon. Le chauffeur a remporté le tout, en parlant de vous au téléphone.";
        }
        if (a == 1) {
          paye(E, -140);
          usa(E, -1);
          return "Neuf cents duvets. Vos équipes dorment très bien pendant leurs pauses. L'équivalent de 140 000 €.";
        }
        if (b == 1) return `${L(E)} avait déjà signé. Il vous a envoyé un oreiller.`;
        paye(E, -70);
        soi(E, 2);
        return "Quatre cent cinquante chacun. Personne n'a compté. Enfin si, deux fois.";
      },
    },
    doyenne: {
      t: "La doyenne a cent huit ans",
      txt: () =>
        "Ancienne infirmière, elle a travaillé dans vos deux maisons, à l'époque où elles se parlaient. Pour son anniversaire, elle veut une chose : que les deux directeurs dansent.",
      c: [
        ["Accepter, et répéter le soir", "Un peu de fatigue. Il faut être deux."],
        ["Envoyer un gâteau de cent huit bougies", "12 000 €, et une surveillance incendie."],
        ["Dire que vous avez mal au genou", "Gratuit. Elle a été infirmière."],
      ],
      film: {
        n: "Cent huit bougies",
        f: [
          ["chambre", ["@v"], "gateau", "Vous dansez, j'espère ?"],
          ["caserne", ["pompier"], "gateau", "Cent huit ? On vient."],
          ["nuit", ["@v", "@a"], "note", "Un, deux, trois."],
        ],
        fin: ["nuit", ["@v"], "note", "De mon temps, on tournait."],
      },
      res(E, a, b) {
        if (a == 0) {
          fat(E, 1, 7);
          if (b == 0) {
            usa(E, 7);
            soi(E, 4);
            points(E, 1);
            return `Une valse avec ${L(E)}, devant toute la ville. Vous avez mené, il dit l'inverse. La doyenne a donné la note : onze sur vingt. Un point d'influence chacun.`;
          }
          usa(E, 4);
          return `${L(E)} n'est pas venu. La doyenne a pris sa place. Vous avez eu du mal à suivre.`;
        }
        if (a == 1) {
          paye(E, 12);
          usa(E, 3);
          return "Cent huit bougies d'un coup. Les pompiers étaient prévenus. Elle a soufflé avant eux.";
        }
        usa(E, -2);
        return b == 0
          ? `${L(E)} a dansé avec elle pendant une heure. Votre genou fait la une.`
          : "Elle a regardé votre genou, puis vos yeux. Elle n'a rien dit. C'était pire.";
      },
    },
    manoeuvre: {
      t: "Grande manœuvre avec les pompiers",
      txt: () =>
        "Les pompiers organisent un exercice : un faux paquebot, de faux blessés, de vrais sandwichs. Il manque trois rôles. Si vous choisissez le même que l'autre, plus rien ne marche.",
      c: [
        ["Diriger l'exercice", "Confiance de l'ARS +5 si vous êtes seul à diriger."],
        ["Soigner les faux blessés", "Confiance des soignants +5 si vous êtes seul à soigner."],
        ["Jouer les faux blessés", "Fatigue −4 pendant un mois si vous êtes seul couché."],
      ],
      film: {
        n: "Ceci est un exercice",
        f: [
          ["terrasse", ["capitaine"], "tel", "Le paquebot est en carton."],
          ["parvis", ["@a", "pompiere"], "civiere", "Je fais le blessé."],
          ["ambulance", ["pompier", "acteur"], "", "Aïe. C'était bien ?"],
        ],
        fin: ["parvis", ["capitaine"], "casquef", "On recommence l'an prochain."],
      },
      res(E, a, b) {
        if (a == b) {
          fat(E, 2, 14);
          return [
            "Deux commandants, deux mégaphones, deux plans. Les blessés ont fini par s'organiser seuls.",
            "Deux équipes de soignants, et personne à soigner. Un pompier a été plâtré par politesse.",
            "Deux hôpitaux entiers allongés sur le quai. Les pompiers ont pris une photo, puis des sandwichs.",
          ][a];
        }
        if (a == 0) tut(E, 5);
        if (a == 1) soi(E, 5);
        if (a == 2) fat(E, -4, 30);
        return [
          "Vous avez dirigé sans crier. Le capitaine a demandé votre numéro. L'ARS aussi.",
          "Vos équipes ont soigné quarante faux blessés. L'un d'eux a laissé un pourboire.",
          "Vos équipes ont passé la journée allongées au soleil. Deux d'entre elles ont reçu un prix d'interprétation.",
        ][a];
      },
    },
    fresque: {
      t: "Un artiste veut repeindre un hôpital",
      txt: () =>
        "Il est célèbre, il peint la nuit, et il n'a de peinture que pour un seul bâtiment. Il choisira celui qui lui fait le plus confiance.",
      c: [
        ["Lui donner tous les murs", "Gratuit. Vous ne verrez le sujet qu'au matin."],
        ["Lui donner un mur, et un thème", "20 000 €. Un sujet convenable."],
        ["Demander un croquis en trois exemplaires", "Gratuit. Il déteste cela."],
      ],
      film: {
        n: "Il peint la nuit",
        f: [
          ["rue", ["@a"], "", "Je veux tout le mur."],
          ["nuit", ["jardinier"], "echelle", "Il a pris mon échelle."],
          ["parvis", ["ide", "ide2"], "", "C'est nous, là ?"],
        ],
        fin: ["parvis", ["@a"], "", "Signé en bas à droite."],
      },
      v: (E, c) => [80, 50, 5][c] + prive(E, "fr" + D(E).sin) * 20,
      res(E, a, b, A, B, g, w) {
        if (a == 1) paye(E, 20);
        if (!w)
          return `Il a peint ${H(E)}. ${a == 2 ? "Votre formulaire de croquis est collé au centre de la fresque." : "On voit très bien la fresque depuis votre bureau."}`;
        if (a == 0 && prive(E, "fs" + D(E).sin) < 0.35) {
          usa(E, 3);
          soi(E, -2);
          return "Au matin, la façade montre un directeur géant, endormi sur un tableau de bord. Les visiteurs viennent de loin. On vous reconnaît.";
        }
        usa(E, a == 0 ? 8 : 5);
        points(E, 1);
        return a == 0
          ? "Au matin, toutes vos équipes sont sur la façade, hautes de dix mètres. Même la lingère. Un point d'influence."
          : "Une vague, un phare, un goéland. Convenable, et très regardé. Un point d'influence.";
      },
    },
    stagiaires: {
      t: "Vingt stagiaires, deux hôpitaux",
      txt: () => "L'école du port envoie ses élèves là où on les attend le mieux. Ils se parlent entre eux.",
      c: [
        ["Leur donner un tuteur chacun", "50 000 €. Ils s'en souviendront."],
        ["Leur promettre un babyfoot", "10 000 €. Ils en parleront."],
        ["Leur dire de venir comme ils sont", "Gratuit. Compte la fatigue de vos équipes."],
      ],
      film: {
        n: "Le premier jour",
        f: [
          ["couloir", ["stagiaire", "@a"], "", "C'est par où ?"],
          ["reunion", ["ide"], "calendrier", "J'en prends combien ?"],
          ["caserne", ["stagiaire", "pompier"], "note", "Ici, il y a un babyfoot."],
        ],
        fin: ["couloir", ["stagiaire", "ide2"], "", "Je reste."],
      },
      v: (E, c) => [60, 38, 62 - (E.fm || 30)][c] + prive(E, "sg" + D(E).sin) * 18,
      res(E, a, b, A, B, g, w) {
        paye(E, [50, 10, 0][a]);
        if (w) {
          E.volantS = (E.volantS || 0) + 3;
          soi(E, 3);
          return `${a == 1 ? "Le babyfoot a gagné la bataille. " : ""}Ils viennent chez vous. Trois d'entre eux restent après leur stage : trois soignants de plus.`;
        }
        if (a == 0) {
          soi(E, 3);
          return `Ils ont choisi ${H(E)}. Vos tuteurs s'exercent entre eux. Ils se trouvent très bien.`;
        }
        return `Ils ont choisi ${H(E)}. L'un d'eux a oublié son sac chez vous, et ne l'a pas réclamé.`;
      },
    },
    sirene: {
      t: "La sirène du premier mercredi",
      txt: () =>
        "Elle s'est bloquée. Elle sonne depuis quatre heures, et le bouton d'arrêt se trouve sur le toit de l'un des deux hôpitaux. Personne ne sait lequel.",
      c: [
        ["Fouiller votre toit", "20 000 €. Une chance sur deux."],
        [
          "Envoyer quelqu'un fouiller le toit d'en face",
          "Une chance sur deux aussi. S'il fouille chez lui, vous vous croiserez.",
        ],
        ["Distribuer des bouchons d'oreilles", "8 000 €. Fatigue −2 par rapport au reste du port."],
      ],
      film: {
        n: "Elle ne s'arrête plus",
        f: [
          ["caserne", ["pompier"], "", "On a essayé la prise."],
          ["terrasse", ["pompiere", "plombier"], "cle", "C'est quel bouton ?"],
          ["couloir", ["@a", "ide"], "", "Pardon ?"],
        ],
        fin: ["terrasse", ["pompiere"], "", "Vous entendez ? Rien."],
      },
      res(E, a, b, A, B, g) {
        const moi = g("si") < 0.5 == !!D(E).hote,
          ok = (a == 0 && moi) || (a == 1 && !moi),
          lui = (b == 0 && !moi) || (b == 1 && moi);
        if (a == 0) paye(E, 20);
        if (a == 2) paye(E, 8);
        if (ok && lui) {
          points(E, 1);
          usa(E, 3);
          return "Vos deux équipes ont appuyé en même temps sur le même bouton. Le silence qui a suivi a duré presque une minute. Un point d'influence chacun.";
        }
        if (ok) {
          points(E, 2);
          usa(E, 5);
          return `Le bouton était ${moi ? "chez vous, derrière une antenne" : `chez ${L(E)}, sous un nid de goéland`}. Votre équipe a coupé la sirène. La ville vous offre à boire. Deux points d'influence.`;
        }
        if (lui)
          return `${L(E)} a trouvé le bouton. Il était ${moi ? "sur votre toit" : "sur le sien"}. Il le raconte bien.`;
        fat(E, a == 2 ? 1 : 3, 14);
        return "Personne ne l'a trouvé. La pile s'est vidée jeudi, vers midi.";
      },
    },
  };
  Object.assign(S, suite({ paye, usa, soi, tut, fat, faute, points, prive, L, H, D, e0 }));
  for (const k in S) if (S[k].film) FILMS["s:" + k] = S[k].film;
  return S;
};

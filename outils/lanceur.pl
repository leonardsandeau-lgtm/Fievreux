#!/usr/bin/perl
# Plan blanc, jeu à deux ou à trois sur le même Wi-Fi. Double-cliquez : le jeu s'ouvre ici, l'autre joueur ouvre l'adresse affichée.
# Ce programme ne donne que le jeu contenu dans ce fichier, aucun autre fichier du Mac. Fermer la fenêtre l'arrête.
use strict; use warnings; use IO::Socket::INET; use IO::Select; use Socket qw(SOMAXCONN);
$| = 1; $SIG{PIPE} = 'IGNORE';
my $PORT = $ENV{PLAN_PORT} || 8321; my $MUET = $ENV{PLAN_MUET};
my $VERSION = '__VERSION__';

# le jeu, rangé à la fin de ce fichier
open(my $moi, '<:raw', $0) or die "Fichier illisible.\n";
my $jeu = do { local $/; <$moi> }; close $moi;
$jeu =~ s/\A.*?\n__END__\n//s or die "Fichier incomplet.\n";

sub ouvre { my $u = shift; return if $MUET; system('/usr/bin/open', '-a', 'Google Chrome', $u) == 0 or system('/usr/bin/open', $u) }
my $local = "http://localhost:$PORT";
my $S = IO::Socket::INET->new(LocalAddr => '0.0.0.0', LocalPort => $PORT, Listen => SOMAXCONN, ReuseAddr => 1, Proto => 'tcp');
if (!$S) {
  my $c = IO::Socket::INET->new(PeerAddr => '127.0.0.1', PeerPort => $PORT, Timeout => 2); my $r = '';
  if ($c) { print $c "GET /version HTTP/1.0\r\nHost: localhost\r\n\r\n"; local $SIG{ALRM} = sub { close $c }; alarm 3; $r = join '', <$c>; alarm 0 }
  if ($r =~ /plan-blanc \Q$VERSION\E/) { print "\nLe jeu tourne déjà dans une autre fenêtre. Je l'ouvre.\n\n"; ouvre("$local/"); exit }
  print $r =~ /plan-blanc/ ? "\nUne autre version du jeu tourne déjà. Fermez son autre fenêtre de Terminal, puis relancez.\n\n" : "\nUn autre programme occupe le port $PORT. Redémarrez le Mac, puis relancez.\n\n"; exit 1
}
$S->blocking(0);
my $nom = $ENV{PLAN_NOM} || `/usr/sbin/scutil --get LocalHostName 2>/dev/null` || ''; $nom =~ s/[^A-Za-z0-9-]//g;
# l'adresse de ce Mac sur le Wi-Fi : aucun message n'est envoyé, on demande seulement quel chemin serait pris
sub ip { my $u = IO::Socket::INET->new(PeerAddr => '192.0.2.1', PeerPort => 9, Proto => 'udp'); $u ? $u->sockhost : '' }
my $jeton = ''; if (open(my $h, '<:raw', '/dev/urandom')) { read $h, my $b, 16; $jeton = unpack 'H*', $b } die "Jeton impossible.\n" if length $jeton < 32;
my $dehors = $nom ? "http://$nom.local:$PORT" : 'http://' . ip() . ":$PORT";
if (!$MUET && -x '/usr/bin/caffeinate') { my $p = fork; if (defined $p && !$p) { close $S; exec '/usr/bin/caffeinate', '-i', '-w', getppid; exit } }

print "\n\nPLAN BLANC, JEU À DEUX OU À TROIS\n\nSur chaque autre Mac, ouvrez cette adresse dans Chrome :\n\n    $dehors\n\n",
  ($nom && ip() ? "Si elle ne s'ouvre pas : http://" . ip() . ":$PORT\n\n" : ''),
  "Laissez cette fenêtre ouverte pendant la partie. Pour arrêter, fermez-la.\n\n";
ouvre("$local/");

my %B;                # boîte de chaque joueur : h (ce Mac) et i (l'invité) => {sid, ip, t, m}
my %C; my $sel = IO::Select->new($S); my $actif = time;

my $STYLE = '<meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>body{margin:0;min-height:100vh;background:#152a63;color:#fff;font:20px/1.5 "Avenir Next",Avenir,sans-serif;display:grid;place-content:center;padding:40px;box-sizing:border-box}main{max-width:620px}h1{font-size:56px;line-height:1;margin:0 0 24px}button{border:0;background:#f0b91e;color:#262624;font:700 22px "Avenir Next",Avenir,sans-serif;padding:18px 28px;min-height:44px;cursor:pointer}button:focus-visible{outline:4px solid #fff;outline-offset:4px}</style>';
sub passage { my $base = shift; return "<!DOCTYPE html><html lang=\"fr\"><title>Passer la partie</title>$STYLE<main><h1 id=t>Passer la partie</h1><p id=p></p><button id=b hidden>Passer la partie</button></main><script>const J='$jeton',U='$base';" . <<'P' . '</script></html>' }
const $=i=>document.getElementById(i),d={};let x=null,n=0;function lis(){try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^(carte2:)?hopital-/.test(k))d[k]=localStorage.getItem(k)}}catch{}
for(const k of["carte2:hopital-a-deux","hopital-a-deux"])try{const e=JSON.parse(d[k]);if(e.duo&&(!x||e.t>x.t))x=e}catch{}
if(!x&&location.protocol=="file:"&&n++<8)return setTimeout(lis,400);
if(location.protocol!="file:"||!x){$("t").textContent="Aucune partie à deux ici";$("p").textContent="Ouvrez une fenêtre de Google Chrome, celui avec lequel vous avez joué, puis glissez-y ce fichier. Il se trouve dans vos téléchargements."}
else{$("p").textContent=`${x.duo.hM} et ${x.duo.hL}, année ${1+Math.floor(x.t/364)}. Fermez d'abord l'ancien jeu. La partie est copiée : l'ancien fichier garde la sienne.`;$("b").hidden=false;
let w=null;$("b").onclick=()=>{w=window.open(U+"/?passage="+J,"_blank")};
addEventListener("message",e=>{if(!w||e.source!=w||e.origin!=U)return;if(e.data?.plan=="pret")w.postMessage({plan:J,d},U);if(e.data?.plan=="fait"){$("t").textContent="C'est fait";$("p").textContent="La partie est dans l'autre onglet. Vous pouvez fermer celui-ci.";$("b").hidden=true}})}}
lis();
P

sub rend { my ($c, $code, $type, $corps, @plus) = @_;
  $C{$c}{out} = join("\r\n", "HTTP/1.1 $code", "Content-Type: $type", 'Content-Length: ' . length($corps), 'Cache-Control: no-store', 'Connection: close', 'X-Content-Type-Options: nosniff', @plus, '', '') . $corps; $sel->add($c) }

sub traite { my ($c, $met, $url, $tete, $corps) = @_; my ($hote) = $tete =~ /^Host:[ \t]*([^\s]*)/mi; $hote = lc($hote // ''); $hote =~ s/:\d+$//;
  my $ici = $c->sockhost; my $lui = $c->peerhost; my $mac = $lui eq $ici || $lui =~ /^127\./; my $R = $mac ? 'h' : 'i'; $R = 'i' if $ENV{PLAN_ESSAI} && $hote ne 'localhost';
  # seulement le réseau de la maison, et seulement sous nos propres noms
  return rend($c, '403 Forbidden', 'text/plain', '') unless $lui =~ /^(127|10|192\.168|169\.254|172\.(1[6-9]|2\d|3[01]))\./;
  $lui = $hote if $ENV{PLAN_ESSAI} && $R eq 'i';
  return rend($c, '403 Forbidden', 'text/plain', '') unless $ENV{PLAN_ESSAI} || $hote eq 'localhost' || $hote eq '127.0.0.1' || $hote eq $ici || $nom && $hote eq lc "$nom.local";
  $actif = time; my ($ch) = split /\?/, $url;
  return rend($c, '200 OK', 'text/plain', "plan-blanc $VERSION") if $ch eq '/version';
  if ($met eq 'POST') { return rend($c, '403 Forbidden', 'text/plain', '') unless $tete =~ /^X-Plan: *1/mi;
    if ($ch eq '/w') { my ($sid) = $tete =~ /^X-Sid: *([a-z0-9]{1,12})/mi; return rend($c, '400 Bad Request', 'text/plain', '') unless $sid && $corps =~ /\A\{.*\}\z/s;
      # à trois (l'hôte écrit "tri":1), les invités ont deux places, i et j ; l'hôte lit les deux boîtes
      my $vif = sub { my $x = $B{$_[0]}; $x && time - $x->{t} < 75 ? $x->{m} : 'null' }; my $mien = sub { my $x = $B{$_[0]}; $x && ($x->{sid} eq $sid || $x->{vieux}{$sid}) };
      if ($R eq 'i' && $vif->('h') =~ /"tri":1[,}]/) { $R = $mien->('j') ? 'j' : $mien->('i') || $B{i} && $B{i}{ip} eq $lui ? 'i' : $B{j} && $B{j}{ip} eq $lui ? 'j' : !$B{i} || time - $B{i}{t} >= 20 ? 'i' : 'j' }
      elsif ($R eq 'i' && !$B{i} && $mien->('j')) { $B{i} = delete $B{j} }
      my $b = $B{$R};
      # le dernier onglet ouvert l'emporte ; un troisième ordinateur attend que l'invité soit parti
      if ($b && $b->{sid} ne $sid && ($b->{vieux}{$sid} || $b->{ip} ne $lui && time - $b->{t} < 20)) { return rend($c, '200 OK', 'application/json', '{"r":"occupe","m":null}') }
      if (!$b || $b->{sid} ne $sid) { my %v = $b && $b->{ip} eq $lui ? (%{$b->{vieux}}, $b->{sid} => 1) : (); $b = $B{$R} = {sid => $sid, ip => $lui, vieux => \%v} }
      $b->{t} = time; $b->{m} = $corps;
      return rend($c, '200 OK', 'application/json', '{"r":"ok","m":' . $vif->($R eq 'h' ? 'i' : 'h') . ($R eq 'h' ? ',"L":[' . $vif->('i') . ',' . $vif->('j') . ']' : '') . '}') }
    if ($ch eq '/passage' && $R eq 'h') { my $f = ($ENV{TMPDIR} || '/tmp') . "/passer-la-partie-$jeton.html"; open(my $h, '>:raw', $f) or return rend($c, '500 Error', 'text/plain', ''); print $h passage($local); close $h; ouvre($f); return rend($c, '200 OK', 'text/plain', 'ok') }
    return rend($c, '404 Not Found', 'text/plain', '') }
  return rend($c, '405 Method Not Allowed', 'text/plain', '') if $met ne 'GET' && $met ne 'HEAD';
  if ($ch eq '/') { return rend($c, '302 Found', 'text/plain', '', "Location: $local/") if $R eq 'h' && $hote ne 'localhost';
    my $w = "<script>window.__WIFI={de:'$R',adr:'$dehors',ip:'" . ($nom && ip() ? 'http://' . ip() . ":$PORT" : '') . "',jeton:'$jeton',trois:1}</script>"; my $p = $jeu; $p =~ s/<head>/<head>$w/ or $p = $w . $p; return rend($c, '200 OK', 'text/html; charset=utf-8', $p, 'X-Frame-Options: DENY') }
  return rend($c, '200 OK', 'text/html; charset=utf-8', passage("http://$hote:$PORT"), 'Content-Disposition: attachment; filename="passer-la-partie.html"') if $ch eq '/passage';
  return rend($c, '200 OK', 'text/html; charset=utf-8', "<!DOCTYPE html><html lang=\"fr\"><title>Plan blanc</title>$STYLE<main><h1>Le jeu continue dans l'autre onglet</h1><p>Vous pouvez fermer celui-ci.</p></main></html>") if $ch eq '/ailleurs';
  return rend($c, '204 No Content', 'text/plain', '') if $ch eq '/favicon.ico';
  rend($c, '404 Not Found', 'text/plain', '') }

sub ferme { my $c = shift; $sel->remove($c); delete $C{$c}; close $c }
while (1) {
  my @o = grep { length($C{$_}{out} // '') } map { $_->{s} } values %C; my $W = IO::Select->new(@o);
  my ($r, $w) = IO::Select->select($sel, $W, undef, 1);
  for my $c (@{$w || []}) { next unless $C{$c}; my $n = syswrite $c, $C{$c}{out}, 262144; if (!defined $n) { ferme($c) unless $!{EAGAIN} || $!{EINTR}; next } substr($C{$c}{out}, 0, $n) = ''; $C{$c}{t} = time; if (!length $C{$c}{out}) { shutdown $c, 1; $C{$c}{fin} = 1 } }
  for my $c (@{$r || []}) {
    if ($c == $S) { while (my $n = $S->accept) { if (keys %C > 60) { close $n; next } $n->blocking(0); $C{$n} = {s => $n, in => '', t => time}; $sel->add($n) } next }
    my $d = $C{$c} or next; my $n = sysread $c, my $x, 65536; if (!defined $n) { ferme($c) unless $!{EAGAIN} || $!{EINTR}; next } if (!$n) { ferme($c); next }
    next if $d->{vu}; $d->{in} .= $x; $d->{t} = time;
    if ($d->{in} !~ /\A[A-Z]/ || length $d->{in} > 100000) { ferme($c); next }    # Chrome essaie parfois en https : on referme, il revient en http
    next unless $d->{in} =~ /\A([A-Z]+) (\S+) HTTP\/1\.[01]\r?\n(.*?\r?\n)\r?\n(.*)\z/s; my ($m, $u, $h, $b) = ($1, $2, $3, $4); my ($l) = $h =~ /^Content-Length: *(\d+)/mi; $l ||= 0;
    if ($l > 60000) { ferme($c); next } next if length $b < $l; $d->{vu} = 1; traite($c, $m, $u, $h, substr $b, 0, $l) }
  for my $c (map { $_->{s} } values %C) { ferme($c) if time - $C{$c}{t} > 15 }
  if (time - $actif > 3600) { print "Plus personne depuis une heure : le jeu s'arrête.\n"; exit }
}

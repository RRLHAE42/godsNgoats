# Every tile picture, listed under the ONE god whose board deals it. Kelly's rule (Dec 27): "The art in each board should be from that god's level only."
# (id, name, source, crop, style). Sources:  "fig:x"  Kelly's Figma picture x (exported Dec 27; kept out of the repo as a full picture)
#   "x.png"  that god's own art folder, <god>/art/   "terrain/..." a shared ground that this god's level really uses   "sk:N" stand-in sketch N from the god's "Draw list v2" in Figma
# crop = (left, top, right, bottom) in the source's own pixels, or None for the whole drawing.
# style: "c" stands alone; "p" cut through a drawing, so it gets a framed panel; "t" a ground or wall square; None = p for a crop of a Figma picture, c for the rest.
F, C, T = "p", "c", "t"
def frame(x, y, w, h, n, k): return (x + round(w / n * k), y, x + round(w / n * (k + 1)), y + h)   # frame k of a strip of n
D = "clean/sprites.png"   # Dionysus's and Athena's atlases
def loom(cx, cy): return ("clean/tiles.png", (cx * 130 + 14, cy * 130 + 12, cx * 130 + 114, cy * 130 + 112), T)
def big(*c): return tuple(round(v * 1024 / 480) for v in c)   # a crop measured on the 480-wide export, on the full 1024-wide one
G = {
 # ---------- Greek
 "persephone": [
  ("persephone","Persephone","fig:persephone",(78,18,308,190),F),("pomegranate","Persephone's pomegranate","fig:persephone",(240,112,312,192),F),
  ("siren","The Siren","clean/siren-sing.png",None,C),("siren-eat","The Siren's snack","clean/siren-eat.png",None,C),("comes-back","Persephone comes back","clean/comes-back.png",None,C),
  ("kneel","Hades visits","clean/hades-b.png",None,C),("poof","Hades, gone","clean/hades-poof.png",None,C),("magic-hedge","The magic hedge","hedge-magic.png",None,C),
  ("winter-berries","Winter berries","hedge-winter-2.png",None,C),("shrine","A garden shrine","shrine.png",None,C),("lily-pond","The lily pond","pond.png",None,C),
  ("ice-pond","The frozen pond","pond-ice.png",None,C),("home-pen","The goat pen","pen.png",None,C),("fence","The flower fence","fence.png",None,C),
  ("fainter","A fainting goat","clean/goat-idle.png",None,C),("fainted","Fainted","clean/goat-faint.png",None,C),("many-goats","More goats","clean/spawn-goats.png",None,C),
  ("shepherd","The shepherd","clean/shep-front.png",None,C),("mud","Mud","floor-mud.png",None,T),("snow","Snow","floor-snow.png",None,T)],
 "hades": [
  ("hades","Hades","fig:hades",(60,8,232,150),F),("cerberus","Cerberus","clean/dog-howl.png",None,C),("bone-goat","A skeleton goat","clean/bone-goat-yell.png",None,C),
  ("bone-faint","A fainted skeleton","clean/bone-goat-faint.png",None,C),("ember-goat","An ember goat","clean/goat-idle.png",None,C),("together","Hades and Persephone","clean/hades-and-p-appear.png",None,C),
  ("heartbreak","Heartbroken Hades","clean/hades-heartbreak.png",None,C),("hades-power","Hades's power","clean/hades-power-up.png",None,C),("p-visits","Persephone visits","clean/persephone.png",None,C),
  ("thorns","The thorn hedge","hedge-thorns.png",None,C),("red-leaves","The red leaf hedge","hedge-leaves.png",None,C),("lava","Lava","lava.png",None,T),("pink-lava","Pink lava","p-lava.png",None,T),
  ("cold-lava","Hardened lava","p-lava-hardened.png",None,T),("under-pen","The underworld pen","pen.png",None,C),("soul-pond","The soul pond","pond-small.png",None,C),("pink-pond","The pink pond","pond-small-p.png",None,C),
  ("under-shrine","The underworld shrine","shrine.png",None,C),("bident-wall","The bident wall","wall-thorns.png",None,C),("torch-fence","The torch fence","fence-1.png",None,C),
  ("bident","Hades's brooch","fig:hades",(172,114,222,164),F),("hades-cuff","Hades's cuff","fig:hades",(34,214,86,276),F)],
 "pan": [
  ("pan","Pan","fig:pan",(40,4,318,240),F),("pan-dance","Pan plays","clean/pan.png",None,C),("satyr","The satyr","clean/satyr-dance-2.png",None,C),("satyr-staff","The satyr's walk","clean/satyr.png",None,C),
  ("leaf-goat","A leafy goat","clean/goat-idle.png",None,C),("leaf-faint","A fainted leafy goat","clean/goat-faint.png",None,C),("vine-hedge","The vine hedge","hedge.png",None,C),("pan-fence","Pan's fence","fence.png",None,C),
  ("pan-pen","Pan's pen","pen.png",None,C),("pan-pond","The wild wood pond","pond-small.png",None,C),("pan-shrine","Pan's shrine","shrine.png",None,C),("pipes-wall","The pipes carved in stone","wall.png",None,C),
  ("pan-mud","Mud","floor-mud.png",None,T),("pan-path","The wild wood floor","floor.png",None,T),("pan-grapes","Pan's grapes","fig:pan",(74,292,170,388),F),("pan-pipes","Pan's pipes","fig:pan",(186,116,282,240),F),
  ("pan-horn","Pan's horn","fig:pan",(40,2,152,112),F),("pan-hoof","Pan's hoof","fig:pan",(214,390,338,470),F),("pan-cuff","Pan's cuff","fig:pan",(270,176,336,242),F),("pan-rock","A mossy rock","fig:pan",(186,436,368,552),F)],
 "dionysus": [
  ("dionysus","Dionysus","fig:dionysus",(92,4,290,170),F),("dio-power","Dionysus's revel",D,(0,0,253,380),C),("kitty","Kitty, the purple panther","clean/kitty.png",None,C),
  ("kitty-pounce","Kitty pounces",D,frame(0,928,1255,150,5,2),C),("kitty-play","Kitty plays",D,frame(0,584,1036,170,4,1),C),("kitty-carry","Kitty carries a goat",D,(0,382,295,582),C),
  ("cup","The wine cup","fig:dionysus",(38,2,128,116),F),("mask","The laughing mask","fig:dionysus",(186,230,240,294),F),("thyrsus","The pinecone staff","fig:dionysus",(276,2,352,86),F),
  ("barrel","A wine barrel","clean/barrel.png",None,C),("vat","The grape vat","clean/vat.png",None,C),("amphora","An amphora","clean/amphora.png",None,C),("crate","A grape crate","clean/crate.png",None,C),
  ("dio-stone","The vineyard stone","clean/stone.png",None,C),("trellis","The trellis","clean/trellis.png",None,C),("grape-wall","The grape wall","clean/grape-wall.png",None,C),
  ("vine-grapes","Purple grapes",D,frame(297,382,555,200,5,3),C),("vine-withered","A withered vine",D,frame(297,382,555,200,5,4),C),
  ("grape-eater","A goat eating grapes","clean/goat-eat.png",None,C),("dizzy","A dizzy goat",D,frame(0,756,628,170,4,1),C),("snooze","A snoozing goat",D,frame(0,1232,812,150,4,3),C),
  ("wine-puddle","Spilled wine","terrain/art/wine-puddle.png",None,T)],
 "athena": [
  ("athena","Athena","fig:athena",(110,2,300,200),F),("ath-power","Athena sends the owl",D,frame(0,302,1350,160,5,3),C),("owl","Athena's owl",D,frame(0,464,775,150,5,0),C),("owl-light","The owl lights the way",D,frame(0,464,775,150,5,3),C),
  ("shield","Athena's shield","fig:athena",(296,284,430,508),F),("gorgon","The gorgon breastplate","fig:athena",(236,196,316,276),F),("spear","Athena's spear","fig:athena",(44,2,126,92),F),
  ("kid","A wandering kid",D,frame(927,616,304,120,2,0),C),("angora","An angora goat",D,(777,464,915,614),C),("bleat","A mother calls",D,frame(0,616,925,140,5,1),C),("mother-kid","Mother and kid",D,frame(0,616,925,140,5,4),C),
  ("marble","The marble block","clean/marble.png",None,C),("olive-hedge","The olive hedge","clean/tiles.png",(0,0,128,128),T),("loom-owl","The owl loom",*loom(5,0)),("loom-athena","The Athena loom",*loom(0,1)),
  ("loom-goats","The goat loom",*loom(1,1)),("loom-night","The night owl loom",*loom(2,1)),("loom-torn","The torn loom",*loom(3,1)),("loom-web","The webbed loom",*loom(4,1)),("loom-spider","Arachne's loom",*loom(5,1))],
 "hera": [
  ("hera","Hera","fig:hera",(104,0,254,140),F),("peacock","The Argus peacock","fig:peacock",(0,0,464,467),C),("peacock-walk","The peacock on patrol","fig:peacock-walk",(0,60,901,530),C),
  ("giant-eye","The giant eye","fig:peacock-eye",(1700,14,1900,130),F),("scepter","Hera's scepter","fig:hera-walk",(166,18,236,88),F),("train","Peacock feathers","fig:hera-walk",(60,350,170,460),F),
  ("boer","A Boer goat","fig:boer-bolt",(224,160,450,390),F),("boer-rear","Scared stiff","fig:boer-bolt",(905,40,1290,570),C),("boer-bolt","Bolting","fig:boer-bolt",(1860,220,2380,540),C),
  ("boer-munch","Apple time","fig:boer-burp",(40,215,600,555),C),("gold-goat","A golden goat","fig:boer-gold",None,C),
  ("glow-apple","A golden apple","fig:hera-pack",(10,280,280,570),C),("apple-core","An eaten apple","fig:hera-pack",(620,0,860,260),C),("ribbon-apple","The prize apple","fig:hera-pack",(320,280,570,580),C),
  ("green-apple","An unripe apple","fig:hera-pack",(50,610,250,830),C),("cursed-apple","The cursed apple","fig:hera-pack",(320,590,575,880),C),("apple-tree","The golden apple tree","fig:hera-tree",None,C),
  ("hera-hedge","Hera's hedge","fig:hera-hedge",None,C),("peacock-block","The peacock block","fig:hera-walls",(30,36,372,344),C),("apple-basket","The apple basket","fig:hera-walls",(410,10,790,352),C),
  ("hera-chest","The blue chest","fig:hera-walls",(796,30,1186,352),C),("hera-vase","The peacock vase","fig:hera-walls",(64,368,346,768),C),("cushions","Hera's cushions","fig:hera-walls",(806,460,1176,770),C)],
 # ---------- Egyptian
 "sobek": [
  ("sobek","Sobek","fig:sobek-hi",big(80,60,360,250),F),("sobek-flood","Sobek calls the flood","clean/sobek-flood.png",None,C),("croc","A crocodile","clean/croc.png",None,C),("croc-gulp","Gulp","clean/croc-eat-water.png",None,C),
  ("croc-swim","A swimming crocodile","clean/croc-swim-3.png",None,C),("red-goat","A river goat","clean/goat-idle.png",None,C),("goat-hop","A goat hops","clean/goat-scared-3.png",None,C),("goat-shake","A goat shakes","clean/goat-scared-4.png",None,C),
  ("sun-wall","The sunrise wall","wall-stone-1.png",None,C),
  ("papyrus","Papyrus","wall-plant-1.png",None,C),("lotus","A lotus","wall-plant-2.png",None,C),("cattails","Cattails","wall-plant-3.png",None,C),("marsh-hedge","The marsh hedge","terrain/art/kit/hedge-marsh.png",None,C),
  ("sobek-staff","Sobek's staff","fig:sobek-hi",big(352,20,466,134),F),("sobek-sun","Sobek's sun crown","fig:sobek-hi",big(156,2,266,112),F),("sobek-ankh","Sobek's ankh","fig:sobek-hi",big(262,238,326,320),F),
  ("sobek-apron","The crocodile apron","fig:sobek-hi",big(222,456,326,560),F),("sobek-foot","Sobek's foot","fig:sobek-hi",big(82,560,196,674),F),("deep-water","Deep water","terrain/art/water-full.png",None,T),("quicksand","Quicksand","terrain/art/quicksand.png",None,T)],
 "anubis": [
  ("anubis","Anubis","fig:anubis-hi",big(78,2,322,250),F),("crook","Anubis's crook","fig:anubis-hi",(735,92,975,320),F),("staff-ankh","The hanging ankh","fig:anubis-hi",(866,284,976,446),F),("eye-band","The eye armband","fig:anubis-hi",(214,470,382,610),F),
  ("eye-cuff","The eye cuff","fig:anubis-hi",(200,690,340,850),F),("scarab","The winged scarab","fig:anubis-hi",(464,1000,626,1160),F),("moons","The moon sash","fig:anubis-hi",(466,850,622,1010),F),("sun-belt","The sun buckle","fig:anubis-hi",(480,636,622,776),F),
  ("nemes","Anubis's headcloth","fig:anubis-hi",(160,270,360,470),F),("anubis-fist","Anubis's grip","fig:anubis-hi",(690,430,900,620),F),("anubis-sandal","Anubis's sandal","fig:anubis-hi",(446,1330,706,1510),F),("anubis-cape","Anubis's cape","fig:anubis-hi",(70,820,250,1000),F)],
 "ra": [("ra","Ra","sk:0",(36,0,124,118),1),("barque","The sun barque","sk:1",(8,14,154,112),2),("apep","Apep, the serpent","sk:2",(0,46,158,114),3),("gates","The gates of the night","sk:3",(8,8,152,112),4),("dunes","The desert","sk:4",(14,26,146,108),6),
  ("palms","Date palms","sk:5",(2,6,86,66),5),("obelisk","The obelisk","sk:6",(6,48,54,116),4),("offering","The offering table","sk:6",(58,70,104,116),5),("sun-stand","The sun stand","sk:6",(108,44,158,116),2),("railing","The temple railing","sk:7",(4,18,86,92),6),("ra-shrine","Ra's shrine","sk:8",(76,30,160,110),1)],
 # ---------- Isis, Set: stand-ins too
 "isis": [("isis","Isis","sk:0",(26,8,138,118),1),("wings","Isis's wings","sk:1",(14,12,148,102),2),("kite","The kite","sk:2",(2,2,144,116),3),("reeds","Papyrus reeds","sk:3",(4,10,160,118),6),("scorpions","Scorpions","sk:4",(14,52,146,118),4),
  ("reed-hedge","The reed hedge","sk:5",(2,14,90,70),5),("jar","The water jar","sk:6",(6,70,54,116),5),("basket","The reed basket","sk:6",(58,72,106,116),1),("falcon","The falcon statue","sk:6",(110,56,158,116),4),("reed-fence","The reed fence","sk:7",(4,24,86,92),2),("isis-shrine","Isis's shrine","sk:8",(76,30,160,112),6)],
 "set": [("set","Set","sk:0",(44,6,130,118),1),("sandstorm","The sandstorm","sk:1",(14,20,146,104),2),("dune","The dunes","sk:2",(14,26,146,108),6),("scrub","Dry scrub","sk:3",(2,30,88,70),5),("column","The broken column","sk:4",(4,68,54,118),4),
  ("red-rock","The red rock","sk:4",(56,68,106,118),1),("bleached-bones","Bleached bones","sk:4",(106,78,158,118),3),("bone-fence","The bone fence","sk:5",(4,20,86,92),2),("set-shrine","The eye shrine","sk:6",(76,30,160,110),4)],
 # ---------- Mesopotamian
 "baal": [
  ("baal","Baal","fig:baal",(122,0,316,190),F),("bull","The bull stone","wall-bull.png",None,C),("bolt","Lightning strikes","fx-strike.png",None,C),("gold-bolt","A golden bolt","fx-bolt-2.png",None,C),("altar","Baal's altar","wall-altar.png",None,C),
  ("dust-devil","A dust devil","fx-dust-devil.png",None,C),("ram-pillar","The ram pillar","wall-ram-pillar.png",None,C),("baal-amphora","The red amphora","wall-amphora.png",None,C),("ember-rocks","Ember rocks","wall-boulders.png",None,C),
  ("bramble","Brambles","wall-bramble.png",None,C),("brazier","The brazier","wall-brazier.png",None,C),("gate","The storm gate","wall-gate.png",None,C),("pit","The pit","wall-pit.png",None,C),("ruin","A ruined wall","wall-ruin.png",None,C),
  ("post","The storm post","wall-post.png",None,C),("wheat","Dead wheat","wall-wheat.png",None,C),("baal-sun","The drought sun","fx-sun.png",None,C),("storm-cloud","The storm cloud","fx-cloud.png",(0,0,220,158),C),("splash","The flood","fx-puddle.png",None,C),
  ("wind","The wind","fx-wind.png",None,C),("cracks","Cracked earth","fx-cracks.png",None,C),("hoof","A hoofprint","fx-hoof.png",(0,0,135,125),C),("thunder-ring","Thunder","fx-ring.png",None,C),("baal-storm","Baal's storm","clean/taunt-storm.png",None,C),
  ("trident","Baal's trident","fig:baal",(14,2,120,128),F),("baal-grapes","Baal's grapes","fig:baal",(100,284,204,374),F)],
 "inanna": [
  ("inanna","Inanna","fig:inanna-hi",big(106,0,330,226),F),("star-staff","The star of Inanna","fig:inanna-hi",(690,16,1010,286),F),("gold-star","The morning star","fig:inanna-hi",(42,120,236,314),F),("lion","The winged lion","fig:inanna-hi",(284,994,446,1164),F),
  ("griffin","The griffin","fig:inanna-hi",(434,940,622,1120),F),("star-belt","The star buckle","fig:inanna-hi",(580,520,706,640),F),("coins","The coin belt","fig:inanna-hi",(366,690,600,890),F),("tassels","Inanna's tassels","fig:inanna-hi",(596,1150,700,1300),F),
  ("inanna-bangles","Inanna's bangles","fig:inanna-hi",(100,350,260,510),F),("night-skirt","The night skirt","fig:inanna-hi",(400,860,540,985),F),("purple-hem","The purple robe","fig:inanna-hi",(30,860,240,1060),F),("inanna-sandal","Inanna's sandal","fig:inanna-hi",(606,1370,814,1510),F)],
 "dumuzi": [("dumuzi","Dumuzi","sk:0",(46,20,114,118),1),("sheep","A sheep","sk:0",(112,82,152,118),2),("geshtinanna","Geshtinanna","sk:1",(48,10,130,118),3),("sheepfold","The sheepfold","sk:2",(20,16,142,116),4),("galla","A galla","sk:3",(52,10,130,118),6),
  ("dum-hedge","The reed hedge","sk:4",(2,20,88,68),5),("lamb","The lamb","sk:5",(6,80,54,118),6),("churn","The milk churn","sk:5",(56,66,106,118),1),("hay","The hay pile","sk:5",(108,70,158,118),2),("fold-fence","The sheepfold fence","sk:6",(4,26,78,92),3),("grain-shrine","The grain shrine","sk:7",(76,34,160,110),4)],
 "enki": [("enki","Enki","sk:0",(8,8,148,118),1),("canal","The canal","sk:1",(14,26,146,108),2),("sluice","The sluice gate","sk:2",(14,24,142,112),4),("tablet","The me tablet","sk:3",(24,8,146,116),5),("reed-boat","The reed boat","sk:4",(12,34,152,114),3),
  ("fruit-palms","Fruiting palms","sk:5",(2,8,88,68),6),("water-jar","The water jar","sk:6",(4,66,54,118),1),("reed-bundle","The reed bundle","sk:6",(56,58,104,118),6),("fish-basket","The fish basket","sk:6",(106,70,158,118),5),("marsh-fence","The marsh fence","sk:7",(4,26,86,92),2),("fish-shrine","The fish shrine","sk:8",(76,36,160,110),4)],
 # ---------- Celtic, Finnic, Norse, Slavic
 "cernunnos": [
  ("cernunnos","Cernunnos","fig:cernunnos",(18,2,284,190),F),("ghost-wolf","A ghost wolf","clean/ghost-dog-howl.png",None,C),("wolf-run","The wolf runs","clean/ghost-dog-run-3.png",None,C),
  ("forest-magic","The forest magic","clean/cern-magic.png",None,C),("cern-walk","Cernunnos walks","clean/cern-walk-a.png",None,C),("acorn-goat","An acorn goat","clean/goat-idle.png",None,C),("acorn-faint","A fainted acorn goat","clean/goat-faint.png",None,C),
  ("moor-hedge","The moor hedge","hedge.png",None,C),("moor-pen","The mossy pen","pen.png",None,C),("moor-pond","The moss pond","pond-small.png",None,C),("moor-mud","Forest mud","floor-mud.png",None,T),
  ("stag-brooch","The stag brooch","fig:cernunnos",(178,162,236,220),F),("acorns","Acorns","fig:cernunnos",(24,8,84,96),F),("horned-staff","The horned staff","fig:cernunnos",(258,40,362,172),F),("spiral-cuff","The spiral cuff","fig:cernunnos",(38,236,104,308),F),
  ("knot-banner","The knot banner","fig:cernunnos",(172,334,254,420),F),("cern-hoof","The great hoof","fig:cernunnos",(196,470,284,550),F)],
 "tapio": [
  ("tapio","Tapio","fig:tapio",(130,2,318,240),F),("tapio-magic","Tapio's magic mist","clean/tapio-magic.png",None,C),("pine","A pine","tree-pine.png",None,C),("spruce","A spruce","tree-spruce.png",None,C),("stump","A stump","tree-stump.png",None,C),
  ("log","A fallen log","tree-log.png",None,C),("twins","The twin trees","tree-twin.png",None,C),("mossy-rock","A mossy boulder","boulder.png",None,C),("pine-hedge","The pine hedge","hedge.png",None,C),("mist","The magic mist","mist.png",None,T),
  ("goat-smash","Goat meets hedge","clean/goat-hedge-smash.png",None,C),("rock-smash","Goat meets boulder","clean/goat-boulder-smash.png",None,C),("shep-smash","Goat meets shepherd","clean/goat-shepherd-smash.png",None,C),("goat-rear","A goat rears up","clean/goat-rear.png",None,C),
  ("goat-run","A goat charges","clean/goat-run-4.png",None,C),("goat-yell","A goat yells","clean/goat-yell.png",None,C),("shep-down","The shepherd, flattened","clean/shepherd-down.png",None,C),("shep-up","The shepherd gets up","clean/shepherd-up.png",None,C),
  ("tree-banner","The pine banner","fig:tapio",(206,370,322,486),F),("pinecone","A pinecone","fig:tapio",(300,322,350,402),F),("tree-cuff","The pine cuff","fig:tapio",(60,282,140,380),F)],
 "thor": [
  ("thor","Thor","fig:thor-hi",big(88,70,322,300),F),("hammer","Thor's hammer","fig:thor-hi",(590,8,930,300),F),("buckle","The great buckle","fig:thor-hi",(486,670,626,810),F),("beard","Thor's braids","fig:thor-hi",(400,350,570,600),F),("knots","The knotwork","fig:thor-hi",(490,880,656,1080),F),
  ("pouch","Thor's pouch","fig:thor-hi",(256,760,434,934),F),("thor-cuff","Thor's cuff","fig:thor-hi",(76,680,246,900),F),("thor-boot","Thor's boot","fig:thor-hi",(100,1330,326,1524),F),("wing-helm","The winged helmet","fig:thor-hi",(212,166,376,330),F),
  ("thor-lightning","Thor's lightning","fig:thor-hi",(796,170,990,384),F),("thor-fist","Thor's fist","fig:thor-hi",(90,862,250,1000),F),("red-cape","The red cape","fig:thor-hi",(806,880,1006,1080),F)],
 "veles": [
  ("veles","Veles","fig:veles-hi",big(130,8,322,240),F),("bear","Veles's bear","fig:veles-hi",big(362,256,480,450),F),("horned-snake","The horned snake staff","fig:veles-hi",big(2,6,140,186),F),("night-smoke","Shapes in the smoke","fig:veles-hi",(686,26,1010,306),F),
  ("gold-brooch","The gold brooch","fig:veles-hi",(406,362,524,480),F),("cow","The moon cow","fig:veles-hi",(260,850,416,1076),F),("belt-snake","The robe serpent","fig:veles-hi",(530,684,676,924),F),("bell","The golden bells","fig:veles-hi",(326,650,466,790),F),
  ("veles-pouch","Veles's pouch","fig:veles-hi",(250,650,380,840),F),("veles-hoof","Veles's hoof","fig:veles-hi",(146,1330,330,1522),F),("red-weave","The red weave","fig:veles-hi",(518,900,700,1060),F),("beard-rings","Braids and rings","fig:veles-hi",(520,290,680,510),F)],
 # ---------- Andean, Mesoamerican
 "pachamama": [
  ("pachamama","Pachamama","fig:pachamama",(100,0,340,186),F),("potato-rain","Potato rain","potato-rain.png",None,C),("llama","A llama","clean/llama.png",None,C),("llama-mow","A llama mows","clean/llama-mow.png",None,C),
  ("llama-pummel","A llama, pummeled","clean/llama-pummel.png",None,C),("amaru","The Amaru","clean/amaru-coiled.png",None,C),("amaru-jaw","The Amaru strikes","clean/amaru-jaw.png",None,C),("amaru-slither","The Amaru slithers","clean/amaru-slither-2.png",None,C),
  ("pacha-altar","The stone altar","obst-altar.png",None,C),("pacha-rock","A boulder","obst-boulder.png",None,C),("cactus","A cactus","obst-cactus.png",None,C),("channel","The water channel","obst-channel.png",None,C),("doorway","The stone doorway","obst-doorway.png",None,C),
  ("hut","A stone hut","obst-hut.png",None,C),("potatoes","Potato sacks","obst-potato-sacks.png",None,C),("stairs","The stone stairs","obst-stairs.png",None,C),("shep-pummel","The shepherd, pummeled","clean/shepherd-pummel.png",None,C),("shep-wipe","The shepherd, spat on","clean/shepherd-wipe-1.png",None,C),
  ("grown","The potato patch","tile-grown.png",None,T),("dug","Dug potatoes","tile-potatoes.png",None,T),("seedling","The seedling","fig:pachamama",(246,150,362,284),F),("chilies","Chili peppers","fig:pachamama",(214,308,284,386),F),("mountain-skirt","The mountain skirt","fig:pachamama",(204,430,400,600),F)],
 "ahpuch": [
  ("ahpuch","Ah Puch","fig:ahpuch",(100,6,318,206),F),("night-owl","The night owl","clean/owl.png",None,C),("owl-fly","The owl hunts","clean/owl-fly-4.png",None,C),("owl-carry","Owl steals goat","clean/owl-carry-3.png",None,C),("skull-goat","A skull goat","clean/goat-idle.png",None,C),
  ("smoke-cup","The smoking cup","fig:ahpuch",(270,2,466,250),F),("bone-belt","The skull belt","fig:ahpuch",(250,280,360,390),F),
  ("crossroads","The four roads","fig:xibalba-tiles",(46,16,294,256),T),("bones","The bone floor","fig:xibalba-tiles",(322,16,588,256),T),("scorpion-river","The scorpion river","fig:xibalba-tiles",(906,16,1156,256),T),
  ("smoke","Purple smoke","fig:xibalba-tiles",(46,270,294,514),T),("blades","The house of blades","fig:xibalba-tiles",(322,270,588,514),T),("cold-house","The house of cold","fig:xibalba-tiles",(906,270,1156,514),T),
  ("eyes","Eyes in the dark","fig:xibalba-tiles",(46,530,294,776),T),("ball-ring","The ball court ring","fig:xibalba-tiles",(322,530,588,776),T),("bone-gate","The bone gate","fig:xibalba-tiles",(612,530,876,776),T),("root-door","The root door","fig:xibalba-tiles",(906,530,1156,776),T),
  ("skull-altar","The smoking altar","fig:ahpuch-pack",(24,494,262,768),C),("pyramid","The temple","fig:ahpuch-pack",(304,520,592,774),C),("skull-pool","The purple pool","fig:ahpuch-pack",(900,576,1194,762),C),("candle-skulls","The candle and skulls","fig:ahpuch-pack",(610,546,890,768),C),
  ("night-flowers","Night flowers","fig:ahpuch-pack",(316,292,584,496),C),("root-hedge","The root hedge","fig:ahpuch-pack",(612,286,890,508),C),("thorn-skulls","The skull thorns","fig:ahpuch-pack",(912,292,1190,500),C),("skull-corner","The skull corner","fig:ahpuch-pack",(320,36,580,238),C)],
 "quetzalcoatl": [
  ("quetzalcoatl","Quetzalcoatl","fig:quetzalcoatl-hi",big(196,40,478,236),F),("quetz-eye","The serpent's eye","fig:quetzalcoatl-hi",(660,140,840,300),F),("ear-disc","The spiral ear disc","fig:quetzalcoatl-hi",(480,250,660,420),F),("key-crest","The gold crest","fig:quetzalcoatl-hi",(420,150,610,310),F),
  ("tongue","The forked tongue","fig:quetzalcoatl-hi",(780,310,1022,500),F),("belly","The serpent's belly","fig:quetzalcoatl-hi",(330,480,600,720),F),("spine","The stepped spine","fig:quetzalcoatl-hi",(360,850,620,1000),F),
  ("red-plumes","The red plumes","fig:quetzalcoatl-hi",(780,570,1010,860),F),("green-plumes","The green plumes","fig:quetzalcoatl-hi",(20,330,240,640),F),("tail","The feathered tail","fig:quetzalcoatl-hi",(90,1260,400,1530),F)],
 "ixchel": [
  ("ixchel","Ixchel","fig:ixchel-hi",big(34,2,292,230),F),("moon","The moon","fig:ixchel-hi",(640,20,1010,390),F),("moon-crown","The moon crown","fig:ixchel-hi",(296,4,500,190),F),("rabbit","The moon rabbit","fig:ixchel-hi",(680,940,806,1090),F),("stone-rabbit","The carved rabbit","fig:ixchel-hi",(446,1150,660,1366),F),
  ("ix-jar","Ixchel's jar","fig:ixchel-hi",(284,500,506,700),F),("star-water","The star water","fig:ixchel-hi",(396,690,570,940),F),("jade","The jade pendant","fig:ixchel-hi",(520,460,660,610),F),("ix-flower","The white flower","fig:ixchel-hi",(80,1020,230,1160),F),("ix-moons","The moon phases","fig:ixchel-hi",(530,810,750,990),F),
  ("glyph-shawl","The glyph shawl","fig:ixchel-hi",(790,770,910,990),F),("glyph-earring","The glyph earring","fig:ixchel-hi",(370,284,474,448),F),("jade-bracelet","The jade bracelet","fig:ixchel-hi",(730,340,870,460),F)],
 # ---------- Japanese, Chinese
 "raijin": [
  ("raijin","Raijin","fig:raijin-hi",big(156,84,350,272),F),("drum","The thunder drum","fig:raijin-hi",(462,590,862,1010),F),("mallet","The gold mallet","fig:raijin-hi",(330,70,480,230),F),("sky-bolt","Raijin's lightning","fig:raijin-hi",(840,160,1014,500),F),("red-tassel","The red tassel","fig:raijin-hi",(20,720,170,866),F),
  ("rope","The twisted rope","fig:raijin-hi",(20,450,200,700),F),("bow","The white bow","fig:raijin-hi",(250,710,470,910),F),("cloud","The thundercloud","fig:raijin-hi",(260,1220,540,1510),F),("cloud-cloth","The cloud cloth","fig:raijin-hi",(200,900,440,1110),F),("raijin-sandal","Raijin's sandal","fig:raijin-hi",(120,1180,300,1440),F),("gold-discs","The gold discs","fig:raijin-hi",(470,440,590,620),F)],
 "zhurong": [
  ("zhurong","Zhurong","fig:zhurong-hi",big(130,40,346,234),F),("fire","The fire staff","fig:zhurong-hi",(40,16,280,320),F),("zh-hand","Fire in hand","fig:zhurong-hi",(780,170,1010,490),F),("flame-belt","The flame buckle","fig:zhurong-hi",(504,516,660,670),F),("fire-mountain","The mountain robe","fig:zhurong-hi",(500,890,690,1080),F),
  ("zh-tassel","The gold tassel","fig:zhurong-hi",(420,700,540,930),F),("greave","The gold greave","fig:zhurong-hi",(236,1150,396,1410),F),("zh-boot","Zhurong's sandal","fig:zhurong-hi",(596,1370,836,1520),F),("finial","The staff's foot","fig:zhurong-hi",(100,1300,240,1492),F),("feathers","The fire feathers","fig:zhurong-hi",(246,366,510,540),F),("cloud-scarf","The cloud scarf","fig:zhurong-hi",(190,780,410,944),F)],
 # ---------- Polynesian
 "pele": [
  ("pele","Pele","fig:pele-hi",big(136,46,332,224),F),("hibiscus","Hibiscus","fig:pele-hi",(362,592,562,740),F),("lava-torch","The lava torch","fig:pele-hi",(6,140,236,390),F),("pele-fire","Pele's fire","fig:pele-hi",(770,180,1016,490),F),("volcano","The volcano","fig:pele-hi",(570,850,770,1050),F),
  ("lava-rocks","Lava rocks","fig:pele-hi",(400,1370,560,1530),F),("fern","Ferns","fig:pele-hi",(800,1130,1010,1300),F),("pele-beads","The bead bracelet","fig:pele-hi",(170,470,300,620),F),("pele-earring","The shell earring","fig:pele-hi",(466,290,556,380),F),("tapa","The zigzag band","fig:pele-hi",(480,1060,700,1220),F),("lava-hem","The lava skirt","fig:pele-hi",(40,850,250,1010),F),("pele-smoke","Volcano smoke","fig:pele-hi",(200,0,350,150),F)],
 "tangaroa": [
  ("tangaroa","Tangaroa","fig:tangaroa-hi",big(160,8,340,166),F),("dolphin","A dolphin","fig:tangaroa-hi",(60,70,350,300),F),("hook","The bone hook","fig:tangaroa-hi",(600,360,740,530),F),("jade-hook","The jade hook","fig:tangaroa-hi",(606,730,746,970),F),("paddle-top","The carved wave","fig:tangaroa-hi",(740,10,1020,330),F),
  ("paddle","The great paddle","fig:tangaroa-hi",(690,1200,890,1470),F),("wave","A wave","fig:tangaroa-hi",(850,680,1020,900),F),("whale-tail","The whale tail","fig:tangaroa-hi",(380,870,630,1040),F),("turtle","A turtle","fig:tangaroa-hi",(610,1000,750,1130),F),("feather-cape","The feather cape","fig:tangaroa-hi",(10,600,220,900),F),
  ("rope-knot","The rope knot","fig:tangaroa-hi",(620,580,800,730),F),("tattoo","The spiral tattoo","fig:tangaroa-hi",(260,360,460,580),F),("shells","The shell necklace","fig:tangaroa-hi",(470,300,650,430),F)],
 # ---------- Persian, Steppe, West African, Arctic
 "mithra": [
  ("mithra","Mithra","fig:mithra-hi",big(80,0,324,190),F),("torch","Mithra's torch","fig:mithra-hi",(650,10,970,300),F),("sun-brooch","The sun brooch","fig:mithra-hi",(314,374,494,524),F),("star-bull","The star bull","fig:mithra-hi",(670,790,920,1040),F),("sword","Mithra's sword","fig:mithra-hi",(110,840,390,1190),F),
  ("leaf-cuff","The leaf cuff","fig:mithra-hi",(110,640,260,820),F),("belt-knot","The gold knot","fig:mithra-hi",(460,640,600,790),F),("star-cape","The star cape","fig:mithra-hi",(700,600,960,750),F),("rope-loop","The gold rope","fig:mithra-hi",(290,740,440,850),F),("mithra-sandal","Mithra's sandal","fig:mithra-hi",(490,1310,750,1500),F),("gold-hem","The gold hem","fig:mithra-hi",(640,990,840,1150),F)],
 "tengri": [
  ("tengri","Tengri","fig:tengri-hi",big(110,82,306,262),F),("sky-bird","The white bird","fig:tengri-hi",big(214,20,402,146),F),("bull-belt","The bull buckle","fig:tengri-hi",(590,650,720,790),F),("sky-cloud","A sky cloud","fig:tengri-hi",(700,20,960,240),F),("tengri-feathers","The white feathers","fig:tengri-hi",(350,560,520,770),F),
  ("tengri-boot","Tengri's boot","fig:tengri-hi",(246,1350,426,1524),F),("mountains","The mountains","fig:tengri-hi",(600,1000,800,1160),F),("cloud-robe","The cloud robe","fig:tengri-hi",(300,1040,540,1190),F),("robe-moon","The full moon","fig:tengri-hi",(396,880,520,1000),F),("belt-feathers","The belt feathers","fig:tengri-hi",(580,810,750,1010),F),
  ("sleeve","The gold sleeve","fig:tengri-hi",(130,440,300,680),F),("wind-curl","The wind","fig:tengri-hi",(810,610,1006,840),F),("sky-star","The great star","fig:tengri-hi",(380,90,500,220),F)],
 "oya": [
  ("oya","Oya","fig:oya-hi",big(100,18,310,196),F),("storm","Oya's storm","fig:oya-hi",big(292,8,474,176),F),("oya-sword","Oya's sword","fig:oya-hi",(16,750,250,1130),F),("oya-bolt","The lightning skirt","fig:oya-hi",(500,940,660,1160),F),("cowries","The cowrie belt","fig:oya-hi",(326,560,646,750),F),("necklace","The amber beads","fig:oya-hi",(390,360,610,500),F),
  ("oya-bangles","Oya's armbands","fig:oya-hi",(630,390,770,520),F),("oya-tassel","Oya's tassel","fig:oya-hi",(510,1240,630,1430),F),("oya-foot","Oya's anklets","fig:oya-hi",(110,1330,280,1530),F),("oya-scarf","The purple scarf","fig:oya-hi",(20,460,250,770),F),("red-frill","The red skirt","fig:oya-hi",(720,760,1000,1000),F),("oya-swirl","The wind swirls","fig:oya-hi",(400,910,560,1040),F)],
 "anansi": [
  ("anansi","Anansi","fig:anansi-hi",big(190,12,452,240),F),("spider","Anansi's spider","fig:anansi-hi",(250,226,396,392),C),("medallion","The spider medallion","fig:anansi-hi",(530,580,700,760),F),("web","The web","fig:anansi-hi",(100,1250,340,1490),F),("knee-band","The zigzag cloth","fig:anansi-hi",(230,820,460,1010),F),
  ("kente","The woven cloth","fig:anansi-hi",(290,440,460,640),F),("anansi-foot","Anansi's foot","fig:anansi-hi",(290,1120,470,1290),F),("anansi-bangles","Anansi's bangles","fig:anansi-hi",(40,140,200,360),F),("anansi-beads","The gold beads","fig:anansi-hi",(550,460,740,600),F),("anklet","The gold anklet","fig:anansi-hi",(470,1040,620,1190),F),
  ("locs","Anansi's locs","fig:anansi-hi",(410,120,600,330),F),("spider-cloth","The spider cloth","fig:anansi-hi",(50,840,220,1020),F)],
 "sedna": [
  ("sedna","Sedna","fig:sedna-hi",big(78,80,320,262),F),("spirit-whale","The spirit whale","fig:sedna-hi",(490,50,880,320),F),("bear-staff","The bear staff","fig:sedna-hi",(40,90,310,300),F),("seal-pendant","The seal pendant","fig:sedna-hi",(514,560,652,690),F),("robe-dolphin","The robe dolphin","fig:sedna-hi",(620,900,830,1090),F),
  ("robe-seal","The robe seal","fig:sedna-hi",(240,1110,440,1270),F),("sea-curl","The sea curl","fig:sedna-hi",(780,720,1016,960),F),("ice","The sea ice","fig:sedna-hi",(0,1360,240,1520),F),("sedna-tassel","Sedna's tassel","fig:sedna-hi",(480,870,590,1036),F),("fangs","The tooth necklace","fig:sedna-hi",(500,480,620,590),F),
  ("robe-wave","The robe wave","fig:sedna-hi",(420,1030,610,1140),F),("sedna-grip","Sedna's grip","fig:sedna-hi",(60,530,210,690),F),("fur-hem","The fur hem","fig:sedna-hi",(480,1300,760,1460),F)],
}
P = [(i, god, name, src, crop, style) for god, l in G.items() for i, name, src, crop, style in l]
# drawn from Kelly's own pictures, except the sketches ("sk:"), which are AI stand-ins until she draws the piece
# culture packs: order from the plan; colour = the frame round that pack's portraits; reader = the plan says "yes" to a sensitivity read
PACKS = [
 ("greek","Greek","#3c7a4a",0),("egyptian","Egyptian","#c98a1c",0),("mesopotamian","Mesopotamian","#8e2f2a",0),("celtic","Celtic","#6b7d2a",0),
 ("finnic","Finnic","#2f6f73",0),("norse","Norse","#3f6fa8",0),("slavic","Slavic","#7a4f9e",0),("hindu","Hindu","#c9562a",1),
 ("andean","Andean","#c2553f",1),("mesoamerican","Mesoamerican","#1f8a7c",1),("japanese","Japanese","#b3263a",1),("chinese","Chinese","#d06a10",1),
 ("polynesian","Polynesian","#157f9e",1),("persian","Persian","#5648a8",1),("steppe","Steppe","#4c8fd0",1),("westafrican","West African","#a8620c",1),("arctic","Arctic","#4a86a0",1)]
GOD_PACK = dict(persephone="greek",hades="greek",pan="greek",dionysus="greek",athena="greek",hera="greek",sobek="egyptian",anubis="egyptian",ra="egyptian",isis="egyptian",set="egyptian",baal="mesopotamian",
 inanna="mesopotamian",dumuzi="mesopotamian",enki="mesopotamian",cernunnos="celtic",tapio="finnic",thor="norse",veles="slavic",pachamama="andean",ahpuch="mesoamerican",quetzalcoatl="mesoamerican",
 ixchel="mesoamerican",raijin="japanese",zhurong="chinese",pele="polynesian",tangaroa="polynesian",mithra="persian",tengri="steppe",oya="westafrican",
 anansi="westafrican",sedna="arctic")
# board pictures, each cut from the art of the god whose board uses it, or a terrain tile that god's level really uses. Named <edge or ground>-<god>.
TEX = {
 "edge-persephone":("persephone/art/hedge.png",None),"edge-hades":("hades/art/hedge-thorns.png",None),"edge-pan":("pan/art/hedge.png",None),"edge-dionysus":("dionysus/art/clean/grape-wall.png",None),
 "edge-athena":("athena/art/clean/tiles.png",(130,0,258,128)),"edge-hera":("fig:hera-hedge",None),"edge-sobek":("terrain/art/kit/hedge-marsh.png",None),"edge-baal":("terrain/art/kit/hedge-dry.png",None),
 "edge-cernunnos":("cernunnos/art/hedge.png",None),"edge-tapio":("tapio/art/hedge.png",None),"edge-pachamama":("pachamama/art/tile-overgrown.png",None),"edge-ahpuch":("fig:xibalba-hedge",None),
 "ground-persephone":("persephone/art/floor.png",None),"ground-hades":("hades/art/floor.png",None),"ground-pan":("pan/art/floor.png",None),"ground-dionysus":("terrain/art/vineyard-path-1.png",None),
 "ground-athena":("terrain/art/grove-path-1.png",None),"ground-hera":("terrain/art/meadow-path-1.png",None),"ground-sobek":("terrain/art/water-stagnant.png",None),"ground-baal":("terrain/art/grassland.png",None),
 "ground-cernunnos":("cernunnos/art/floor.png",None),"ground-tapio":("tapio/art/floor.png",None),"ground-pachamama":("pachamama/art/tile-empty.png",None),"ground-ahpuch":("fig:xibalba-tiles",(624,30,864,244))}
# the goat (or llama) that trots home when a pair is matched: two frames of the board god's own. A god with none drawn gets a burst of gold sparks instead.
W = ("clean/goat-walk-a.png", None), ("clean/goat-walk-b.png", None)
RUN = {"persephone": W, "hades": W, "pan": W, "sobek": W, "cernunnos": W, "ahpuch": W, "baal": W, "tapio": (("clean/goat-run-2.png", None), ("clean/goat-run-4.png", None)), "pachamama": (("clean/llama-walk-a.png", None), ("clean/llama-walk-b.png", None)),
 "dionysus": ((D, frame(1038,584,370,170,2,0)), (D, frame(1038,584,370,170,2,1))), "athena": ((D, frame(927,616,304,120,2,0)), (D, frame(927,616,304,120,2,1))), "hera": (("fig:boer-bolt", (1350,270,1840,560)), ("fig:boer-bolt", (1975,225,2375,495)))}

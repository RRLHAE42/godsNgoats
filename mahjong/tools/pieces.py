# Every tile picture: (id, god, name, source, crop). Source "fig:x" = Kelly's Figma picture x (exported Dec 27, kept out of the repo
# as a full picture; the finished tile is in art/tiles). Any other source is a picture already in this repo.
# crop = (left, top, right, bottom) in the source's own pixels, or None for the whole drawing. kind keeps look-alikes apart in one deal.
P = [
 # Greek
 ("persephone","persephone","Persephone","fig:persephone",(78,18,308,190),"face"),
 ("pomegranate","persephone","Persephone's pomegranate","fig:persephone",(240,112,312,192),"round"),
 ("siren","persephone","The Siren","persephone/art/clean/siren-sing.png",None,"figure"),
 ("magic-hedge","persephone","The magic hedge","persephone/art/hedge-magic.png",None,"plant"),
 ("shrine","persephone","A garden shrine","persephone/art/shrine.png",None,"stone"),
 ("lily-pond","persephone","The lily pond","persephone/art/pond.png",None,"water"),
 ("hades","hades","Hades","fig:hades",(60,8,232,150),"face"),
 ("cerberus","hades","Cerberus","hades/art/clean/dog-howl.png",None,"beast"),
 ("bone-goat","hades","A skeleton goat","hades/art/clean/bone-goat-yell.png",None,"goat-bone"),
 ("thorns","hades","The thorn hedge","hades/art/hedge-thorns.png",None,"plant"),
 ("together","hades","Hades and Persephone","hades/art/clean/hades-and-p-appear.png",None,"figure"),
 ("pan","pan","Pan","fig:pan",(40,4,318,240),"face"),
 ("satyr","pan","The satyr","pan/art/clean/satyr-dance-2.png",None,"figure"),
 ("pipes-wall","pan","The pipes carved in stone","pan/art/wall.png",None,"stone"),
 ("pan-pond","pan","The wild wood pond","pan/art/pond-small.png",None,"water"),
 ("dionysus","dionysus","Dionysus","fig:dionysus",(92,4,290,170),"face"),
 ("kitty","dionysus","Kitty, the purple panther","dionysus/art/clean/kitty.png",None,"beast"),
 ("cup","dionysus","The wine cup","fig:dionysus",(38,2,128,116),"gold"),
 ("barrel","dionysus","A wine barrel","dionysus/art/clean/barrel.png",None,"wood"),
 ("vat","dionysus","The grape vat","dionysus/art/clean/vat.png",None,"wood"),
 ("amphora","dionysus","An amphora","dionysus/art/clean/amphora.png",None,"pot"),
 ("grape-eater","dionysus","A goat eating grapes","dionysus/art/clean/goat-eat.png",None,"goat"),
 ("athena","athena","Athena","fig:athena",(110,2,300,200),"face"),
 ("owl","athena","Athena's owl","athena/art/clean/owl.png",None,"bird"),
 ("shield","athena","Athena's shield","fig:athena",(296,284,430,508),"round"),
 ("kid","athena","A wandering kid","athena/art/clean/kid.png",None,"goat"),
 ("hera","hera","Hera","fig:hera",(104, 0, 254, 140),"face"),
 ("peacock","hera","The Argus peacock","fig:peacock",(0,0,464,467),"bird"),
 ("giant-eye","hera","The giant eye","fig:peacock-eye",(1700,14,1900,130),"eye"),
 ("gold-goat","hera","A golden goat","fig:boer-gold",None,"goat-gold"),
 ("boer","hera","A Boer goat","fig:boer",None,"goat-boer"),
 ("gold-apple","hera","A golden apple","fig:hera-pack",(20,0,280,260),"round"),
 ("apple-core","hera","An eaten apple","fig:hera-pack",(620,0,860,260),"food"),
 ("apple-tree","hera","The golden apple tree","fig:hera-tree",None,"plant"),
 # Egyptian
 ("sobek","sobek","Sobek","fig:sobek",(80,8,360,250),"face"),
 ("croc","sobek","A crocodile","sobek/art/clean/croc.png",None,"beast"),
 ("ankh-wall","sobek","The ankh wall","sobek/art/wall-stone-2.png",None,"stone"),
 ("croc-gulp","sobek","Gulp","sobek/art/clean/croc-eat-water.png",None,"goat"),
 ("lotus","sobek","A lotus","sobek/art/wall-plant-2.png",None,"flower"),
 ("anubis","anubis","Anubis","fig:anubis",(78,2,322,250),"face"),
 ("crook","anubis","The ankh crook","fig:anubis",(346,44,460,214),"gold"),
 # Mesopotamian
 ("baal","baal","Baal","fig:baal",(122, 0, 316, 190),"face"),
 ("bull","baal","The bull stone","baal/art/wall-bull.png",None,"stone"),
 ("bolt","baal","Lightning","baal/art/fx-strike.png",None,"bolt"),
 ("altar","baal","Baal's altar","baal/art/wall-altar.png",None,"stone"),
 ("dust-devil","baal","A dust devil","baal/art/fx-dust-devil.png",None,"swirl"),
 ("ram-pillar","baal","The ram pillar","baal/art/wall-ram-pillar.png",None,"stone"),
 ("inanna","inanna","Inanna","fig:inanna",(106,0,330,226),"face"),
 ("star-staff","inanna","The star of Inanna","fig:inanna",(358,6,470,134),"gold"),
 # Celtic
 ("cernunnos","cernunnos","Cernunnos","fig:cernunnos",(18,2,284,190),"face"),
 ("ghost-wolf","cernunnos","A ghost wolf","cernunnos/art/clean/ghost-dog-howl.png",None,"ghost"),
 ("forest-magic","cernunnos","The forest magic","cernunnos/art/clean/cern-magic.png",None,"swirl"),
 # Finnic
 ("tapio","tapio","Tapio","fig:tapio",(130,2,318,240),"face"),
 ("pine","tapio","A pine","tapio/art/tree-pine.png",None,"plant"),
 ("mossy-rock","tapio","A mossy boulder","tapio/art/boulder.png",None,"stone"),
 ("log","tapio","A fallen log","tapio/art/tree-log.png",None,"wood"),
 ("goat-smash","tapio","Goat meets hedge","tapio/art/clean/goat-hedge-smash.png",None,"goat"),
 # Norse, Slavic
 ("thor","thor","Thor","fig:thor",(88,70,322,300),"face"),
 ("hammer","thor","Thor's hammer","fig:thor",(280,4,436,196),"metal"),
 ("veles","veles","Veles","fig:veles",(130,8,322,240),"face"),
 ("bear","veles","Veles's bear","fig:veles",(362,256,480,450),"beast"),
 ("horned-snake","veles","The horned snake staff","fig:veles",(2,6,140,186),"snake"),
 # Andean
 ("pachamama","pachamama","Pachamama","fig:pachamama",(100,0,340,186),"face"),
 ("llama","pachamama","A llama","pachamama/art/clean/llama.png",None,"llama"),
 ("amaru","pachamama","The Amaru","pachamama/art/clean/amaru-coiled.png",None,"snake"),
 ("potatoes","pachamama","Potato sacks","pachamama/art/obst-potato-sacks.png",None,"food"),
 ("cactus","pachamama","A cactus","pachamama/art/obst-cactus.png",None,"plant"),
 ("hut","pachamama","A stone hut","pachamama/art/obst-hut.png",None,"stone"),
 # Mesoamerican
 ("ahpuch","ahpuch","Ah Puch","fig:ahpuch",(100,6,318,206),"face"),
 ("night-owl","ahpuch","The night owl","ahpuch/art/clean/owl.png",None,"bird"),
 ("owl-carry","ahpuch","Owl steals goat","ahpuch/art/clean/owl-carry-3.png",None,"goat"),
 ("skull-altar","ahpuch","The smoking altar","fig:ahpuch-pack",(24,494,262,768),"skull"),
 ("pyramid","ahpuch","The temple","fig:ahpuch-pack",(304,520,592,774),"stone"),
 ("skull-pool","ahpuch","The purple pool","fig:ahpuch-pack",(900,576,1194,762),"water"),
 ("bats","ahpuch","Bats","fig:xibalba-tiles",(612,268,880,518),"bug"),
 ("eyes","ahpuch","Eyes in the dark","fig:xibalba-tiles",(44,528,296,778),"eye"),
 ("quetzalcoatl","quetzalcoatl","Quetzalcoatl","fig:quetzalcoatl",(196,40,478,236),"snake"),
 ("ixchel","ixchel","Ixchel","fig:ixchel",(34,2,292,230),"face"),
 ("moon","ixchel","The moon","fig:ixchel",(280,6,474,216),"round"),
 # Japanese, Chinese
 ("raijin","raijin","Raijin","fig:raijin",(156,84,350,272),"face"),
 ("drum","raijin","The thunder drum","fig:raijin-hi",(462, 590, 862, 1010),"round"),
 ("zhurong","zhurong","Zhurong","fig:zhurong",(130,40,346,234),"face"),
 ("fire","zhurong","Zhurong's fire","fig:zhurong",(366,56,474,214),"fire"),
 # Polynesian
 ("pele","pele","Pele","fig:pele",(136,46,332,224),"face"),
 ("hibiscus","pele","Hibiscus","fig:pele-hi",(362, 592, 562, 740),"flower"),
 ("tangaroa","tangaroa","Tangaroa","fig:tangaroa",(160,8,340,166),"face"),
 ("dolphin","tangaroa","A dolphin","fig:tangaroa",(10,40,168,214),"sea"),
 # Persian, Steppe
 ("mithra","mithra","Mithra","fig:mithra",(80,0,324,190),"face"),
 ("torch","mithra","Mithra's torch","fig:mithra",(308,6,456,202),"fire"),
 ("tengri","tengri","Tengri","fig:tengri",(110,82,306,262),"face"),
 ("sky-bird","tengri","The white bird","fig:tengri",(214,20,402,146),"bird"),
 # West African
 ("oya","oya","Oya","fig:oya",(100,18,310,196),"face"),
 ("storm","oya","Oya's storm","fig:oya",(292,8,474,176),"swirl"),
 ("anansi","anansi","Anansi","fig:anansi",(190,12,452,240),"face"),
 ("spider","anansi","Anansi's spider","fig:anansi-hi",(250, 226, 396, 392),"bug"),
 # Arctic
 ("sedna","sedna","Sedna","fig:sedna",(78,80,320,262),"face"),
 ("spirit-whale","sedna","The spirit whale","fig:sedna",(226,18,448,150),"sea"),
 # Everyone's
 ("fainter","goats","A fainting goat","persephone/art/clean/goat-idle.png",None,"goat"),
 ("fainted","goats","Fainted","persephone/art/clean/goat-faint.png",None,"goat"),
 ("shepherd","goats","The shepherd","persephone/art/clean/shep-front.png",None,"figure"),
 ("home-pen","goats","The goat pen","persephone/art/pen.png",None,"wood"),
]

# culture packs: order from the plan; colour = the frame round that pack's portraits; reader = the plan says "yes" to a sensitivity read
PACKS = [
 ("greek","Greek","#3c7a4a",0),("egyptian","Egyptian","#c98a1c",0),("mesopotamian","Mesopotamian","#8e2f2a",0),("celtic","Celtic","#6b7d2a",0),
 ("finnic","Finnic","#2f6f73",0),("norse","Norse","#3f6fa8",0),("slavic","Slavic","#7a4f9e",0),("hindu","Hindu","#c9562a",1),
 ("andean","Andean","#c2553f",1),("mesoamerican","Mesoamerican","#1f8a7c",1),("japanese","Japanese","#b3263a",1),("chinese","Chinese","#d06a10",1),
 ("polynesian","Polynesian","#157f9e",1),("persian","Persian","#5648a8",1),("steppe","Steppe","#4c8fd0",1),("westafrican","West African","#a8620c",1),("arctic","Arctic","#4a86a0",1),
 ("home","Everyone's","#7a6a48",0)]
GOD_PACK = dict(persephone="greek",hades="greek",pan="greek",dionysus="greek",athena="greek",hera="greek",sobek="egyptian",anubis="egyptian",baal="mesopotamian",
 inanna="mesopotamian",cernunnos="celtic",tapio="finnic",thor="norse",veles="slavic",pachamama="andean",ahpuch="mesoamerican",quetzalcoatl="mesoamerican",
 ixchel="mesoamerican",raijin="japanese",zhurong="chinese",pele="polynesian",tangaroa="polynesian",mithra="persian",tengri="steppe",oya="westafrican",
 anansi="westafrican",sedna="arctic",goats="home")
# crops that stand alone; every other crop is cut through a drawing, so it gets a framed panel in its pack's colour
LOOSE = {"gold-apple","apple-core","peacock","spider","skull-altar","pyramid","skull-pool","bats","eyes"}
# board pictures: board texture id -> source in the repo (or fig:) and crop. "frame" ones edge the table, "ground" ones are the table.
TEX = {
 "f-hedge":("persephone/art/hedge.png",None),"f-thorns":("hades/art/hedge-thorns.png",None),"f-pan":("pan/art/hedge.png",None),"f-grape":("dionysus/art/clean/grape-wall.png",None),
 "f-olive":("athena/art/clean/tiles.png",(0,0,130,130)),"f-hera":("fig:hera-hedge",None),"f-marsh":("cernunnos/art/hedge.png",None),"f-pine":("tapio/art/hedge.png",None),
 "f-potato":("pachamama/art/tile-overgrown.png",None),"f-xibalba":("fig:xibalba-hedge",None),"f-dry":("terrain/art/kit/hedge-dry.png",None),"f-night":("terrain/art/kit/hedge-night.png",None),
 "f-winter":("terrain/art/kit/hedge-winter-1.png",None),"f-forest":("terrain/art/kit/hedge-forest.png",None),
 "g-meadow":("persephone/art/floor.png",None),"g-ash":("hades/art/floor.png",None),"g-pan":("pan/art/floor.png",None),"g-vine":("terrain/art/vineyard-path-1.png",None),
 "g-stone":("terrain/art/mountain-path.png",None),"g-water":("terrain/art/water-still.png",None),"g-stagnant":("terrain/art/water-stagnant.png",None),"g-forest":("cernunnos/art/floor.png",None),
 "g-pine":("tapio/art/floor.png",None),"g-earth":("pachamama/art/tile-empty.png",None),"g-sand":("terrain/art/quicksand.png",None),"g-lava":("terrain/art/hardened-lava.png",None),
 "g-ice":("persephone/art/floor-ice.png",None),"g-grass":("terrain/art/grassland.png",None)}

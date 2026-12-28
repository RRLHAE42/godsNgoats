// Every pack level in menu order. ready: true once its folder is built and played; full: Kelly's level art is in (else Coming soon / low fidelity, her rule of Dec 23).
export const PACKS = [
  ["Egyptian pack", "sobek anubis ra isis set"], ["Mesopotamian pack", "baal inanna dumuzi enki"], ["Celtic pack", "cernunnos morrigan brigid"], ["Finnic pack", "tapio mielikki louhi"], ["Norse pack", "thor odin loki freyja"],
  ["Slavic pack", "veles perun mokosh babayaga"], ["Hindu pack", "ganesha brahma vishnu shiva rama hanuman ravana durga krishna"], ["Andean pack", "pachamama inti mamakilla"], ["Mesoamerican pack", "ahpuch quetzalcoatl ixchel tlaloc tezcatlipoca"],
  ["Japanese pack", "raijin amaterasu susanoo"], ["Chinese pack", "zhurong nuwa sunwukong"], ["Polynesian pack", "pele tangaroa maui"], ["Persian pack", "mithra anahita simurgh"], ["Steppe pack", "tengri umay"], ["West African pack", "oya anansi shango ogun"],
  ["Arctic pack", "sedna"], ["Archangels pack", "michael gabriel raphael uriel"], ["Hermetic pack", "kether chokmah binah chesed geburah tiphareth netzach hod yesod malkuth aether rhea cybele minos adonis phobos helios cronus"]
].map(([name, ids]) => ({ name, ids: ids.split(" ") }));
export const FULL = new Set(["sobek", "cernunnos", "tapio", "pachamama"]);

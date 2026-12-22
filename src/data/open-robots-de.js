// Keyed by public model ID. Only the relevant note is embedded on a model page.
const turtlebot4 =
  'Für die ROS-2-Software liegt eine Lizenz vor. Das Hardware-Repository trennt Zubehör für die Standard- und Lite-Version. Eine gemeinsame Lizenz für das gesamte Fahrgestell ist nicht belegt.';
const stretch =
  'Die angegebene Lizenz gilt für stretch_core. Wähle die ROS-2-Pakete für diese Hardwaregeneration und prüfe die zusätzlichen Bedingungen in den einzelnen Verzeichnissen.';
const panther =
  'MirrorMe beschreibt eine modulare Plattform. Auf der geprüften Produktseite fehlen lizenzierte Fertigungsdateien für diese Variante.';
const openCat =
  'OpenCat stellt programmierbare Firmware für Vierbeiner bereit. Prüfe vor dem Kompilieren, ob die Einstellungen zu deiner Petoi-Platine und deinem Modell passen.';
const turtlebot3 =
  'Die ROS-2-Pakete von ROBOTIS enthalten eigene Start- und Navigationskonfigurationen für Burger und Waffle Pi.';
const manipulator = (model) =>
  `ROBOTIS pflegt ROS-2-Schnittstellen und Startkonfigurationen für ${model}. Die angegebene Lizenz gilt für diese Softwarepakete.`;

export const projectNotesDe = {
  'adeept-quadruped-robot-kit':
    'Der Anbieter bewirbt den Arduino-Bausatz als Open Source. Auf der Produktseite fehlt eine konkrete Lizenz für Konstruktion und Beispiele.',
  'agibot-x1':
    'Das Inferenz- und Simulationsprojekt für den X1 enthält Beispiele für ROS 2 Humble. Die Lizenz gilt für den Code in diesem Repository.',
  'agilex-robotics-cobot-magic':
    'AgileX beschreibt eine Plattform zur Fernsteuerung. Aus der Lizenz des zugrunde liegenden Projekts Mobile ALOHA lassen sich keine Rechte an dieser Plattform ableiten.',
  'agilex-robotics-ros-2-edu-kit-scout-mini':
    'Der ROS-2-Treiber deckt die Scout-Basis ab. Für weitere Sensoren und Kursmaterialien des Lernbausatzes gelten eigene Bedingungen.',
  'alexander-koch-low-cost-robot-arm':
    'Die Kostenschätzung gilt für einen Arm. Für den optionalen Führungsarm gibt es eine eigene Stückliste.',
  'arx-robotics-openx5-bimanual-data-collection-platform':
    'Das X5-SDK ist öffentlich zugänglich. Die Bedingungen für die Weiterverwendung des SDK und der kompletten Zweiarmstation bleiben unklar.',
  'avular-origin-one':
    'Das Gazebo- und ROS-2-Simulationsprojekt für Origin One ist veraltet. Die README verweist auf das Nachfolgeprojekt.',
  'bxi-robotics-elf-3':
    'Der Hersteller wirbt mit der Entwicklung unter ROS 2. Eine Lizenz für die gesamte Konstruktion des Elf 3 ließ sich nicht belegen.',
  'chengdu-humanoid-robot-innovation-center-raydiculousx':
    'Der Bericht zur Vorstellung beschreibt den Roboter. Er enthält keine überprüfbaren Bauunterlagen oder Lizenzangaben für diese Version.',
  'chengdu-humanoid-robot-innovation-center-rw-02op':
    'Für die mobile Plattform gibt es ein Supportportal. Welche Quelldateien und Lizenzbedingungen für dieses Modell gelten, bleibt unklar.',
  'clearpath-robotics-turtlebot-4': turtlebot4,
  'clearpath-robotics-turtlebot-4-lite': turtlebot4,
  'comau-e-do':
    'Comau beschreibt die Steuerung von e.DO als offen. Auf der Produktseite fehlt eine konkrete Lizenz für die gesamte Baugruppe.',
  'ecovacs-bajie':
    'Das SDK umfasst Steuerschnittstellen, Beispiele und Kursnotebooks für Bajie. Die mechanische Konstruktion ist nicht Teil des Repositorys.',
  'enactic-openarm-1-0':
    'Für Führungs- und Folgearm von OpenArm 1.0 gibt es STEP-Dateien, Druckteile und Schaltpläne. Wähle im Hardware-Repository die passende Version.',
  'enactic-openarm-2-0':
    'Die Unterlagen beschreiben die Montage von OpenArm 2.0 und die Kameraoptionen. Wähle im Hardware-Repository die passende Version.',
  'enactic-openarm-cell':
    'Die Unterlagen zeigen Rahmen, Halterungen und Verkabelung für die Integration von OpenArm 2.0. Wähle im Hardware-Repository die passende Version.',
  'enactic-openarm-ker':
    'Die Unterlagen umfassen KER-Montage, Vorrichtungsplatte, Platinen und Kabel. Wähle im Hardware-Repository die passende Version.',
  'faraday-future-ff-faber':
    'Die Produktseite nennt keine spezifische Hardware- oder Softwarelizenz für Faber.',
  'faraday-future-nova':
    'Das Entwicklerportal zeigt Roboterfunktionen. Eine Quellcodelizenz speziell für Nova ließ sich nicht bestätigen.',
  'hands-on-robotics-pupper-v3':
    'Das Pupper-Team dokumentiert Elektronik, Mechanik und die Einrichtung der Firmware. Das angegebene Budget ist ein Richtwert.',
  'hello-robot-stretch-3': stretch,
  'hello-robot-stretch-4': stretch,
  'hello-robot-stretch-re1':
    'Die Lizenz gilt für das Paket body in der Python-Bibliothek von Stretch. Andere Verzeichnisse haben eigene Bedingungen.',
  'hightorque-robotics-mini-pi-plus':
    'HighTorque beschreibt eine offene Forschungsplattform. Die Produktseite nennt keine getrennten Nutzungsbedingungen für Mechanikdateien und Steuerung.',
  'hiwonder-jetmax':
    'Die JetMax-Organisation veröffentlicht Beispielcode. Eine ausdrückliche Erlaubnis zur Weitergabe des gesamten Projekts ließ sich nicht belegen.',
  'hiwonder-mechdog':
    'Der Anbieter veröffentlicht Codebeispiele für MechDog. Die KI-Variante mit Arm hat einen eigenen Eintrag.',
  'hiwonder-mechdog-ai':
    'Aus den Beispielen für den Standard-MechDog gehen die Bedingungen für das KI-Modul und den zusätzlichen Arm nicht hervor.',
  'hiwonder-minihexa':
    'Beispielcode und Entwicklerhandbuch sind getrennt veröffentlicht. Die MIT-Lizenz gilt für die Beispiele.',
  'hiwonder-nexarm':
    'Die öffentlich zugängliche Steuerung enthält Beispiele zum Starten des NexArm unter ROS 2.',
  'hiwonder-wonderduck':
    'Die Laufzeitsoftware steht unter der Apache-Lizenz. Für Druckteile und Platinendateien ist nur die nicht kommerzielle Nutzung vorgesehen. Die Studio-Software hat eine eigene Lizenz.',
  'hugging-face-hopejr':
    'Das Projekt stellt STEP-Dateien für den Arm, Platinen und eine Stückliste bereit. Die Veröffentlichung des Arms reicht für eine Einstufung des gesamten Humanoiden nicht aus.',
  'husarion-panther':
    'Husarion pflegt ROS-2-Pakete mit Treibern, Modellbeschreibungen und Simulationen für Panther und weitere unbemannte Bodenfahrzeuge.',
  'husarion-rosbot-3-pro':
    'Die ROS-2-Pakete für ROSbot enthalten die Plattformbeschreibung und Werkzeuge zur Inbetriebnahme.',
  'inmoov-inmoov':
    'Das Projekt stellt Druckdateien zur nicht kommerziellen Nutzung bereit. Prüfe die Bedingungen für jeden einzelnen Download.',
  'italian-institute-of-technology-icub':
    'Die angegebene Lizenz gilt für icub-main. Die Beschreibungen für die Simulation liegen im separaten Modell-Repository von iCub.',
  'jess-moss-koch-v1-1':
    'Bei den überarbeiteten Armen lässt sich die Stromversorgung ohne Löten anschließen. Achte auf die passenden Getriebeübersetzungen für Führungs- und Folgearm.',
  'kingkong-technology-jumper':
    'Für die eigenen Projektdateien des Jumper-Teams nennt das Repository Apache-Bedingungen. Für Abhängigkeiten gelten separate Bedingungen.',
  'kinova-movo': 'Kinova veröffentlicht die ROS-Software für MOVO unter einer BSD-Lizenz.',
  'leju-robot-kuavo-3-0':
    'Die öffentlichen ROS-Pakete für Kuavo decken mehrere Generationen ab. Prüfe vor der Auswahl eines Entwicklungszweigs, ob er Version 3.0 unterstützt.',
  'luwu-dynamics-xgo-duck':
    'Konstruktion, Druckdaten und Platinendateien dürfen nur nicht kommerziell genutzt werden. Für die separate Laufzeitsoftware ist keine übergreifende Lizenz angegeben.',
  'luwu-dynamics-xgo-lite3':
    'Das Trainingsprojekt von Luwu enthält Laufaufgaben für Lite3 in der Simulation und beim bestärkenden Lernen.',
  'luwu-dynamics-xgo-rider':
    'Die MIT-Lizenz gilt für die Programmiererweiterung von ELECFREAKS, die den Rider unterstützt.',
  'm5stack-stackchan':
    'Firmware und Board-Support-Paket stehen unter der MIT-Lizenz. App, Dienste und Treiber von Drittanbietern sind separat zu prüfen.',
  'mirror-me-black-panther-x': panther,
  'mirror-me-black-panther-x-pro': panther,
  'mit-mini-cheetah':
    'Die Veröffentlichung des MIT umfasst die Cheetah-Steuerungen und den Simulator mit Unterstützung für Mini Cheetah.',
  'mobsya-thymio-3':
    'Ob die Lizenzen früherer Thymio-Generationen für diese Version gelten, geht aus der Produktseite zu Thymio 3 nicht hervor.',
  'niryo-one':
    'Für die älteren ROS-Pakete von Niryo One liegt eine Softwarelizenz vor. Neuere Ned-Modelle verwenden eigene Software.',
  'nvidia-jetbot':
    'Die ursprüngliche Kalkulation setzt einen vorhandenen Jetson Nano voraus. Prüfe vor dem Kauf von Kamera und Motortreiber, welche Plattform du verwendest.',
  'open-duck-open-duck-mini-v2':
    'Zur Konstruktion der Version 2 gehört Software für einen Raspberry Pi Zero 2 W. Das Projekt nennt einen Zielbetrag für die gesamte Stückliste.',
  'openloong-qinglong-mini':
    'MiniLoong veröffentlicht STEP-Baugruppen, Platinendateien, Stücklisten und Steuerungscode gemeinsam. Prüfe die Lizenzen der eingebundenen Software von Drittanbietern.',
  'openloong-qinglong-v3-0':
    'Aus der von der Community entwickelten Steuerung geht keine Hardwarelizenz für Version 3.0 hervor.',
  'petoi-bittle': openCat,
  'petoi-bittle-x': openCat,
  'pollen-robotics-microduck':
    'Das veröffentlichte Rust-Projekt steuert Microduck. Die Rechte an der mechanischen Konstruktion werden getrennt geprüft.',
  'pollen-robotics-reachy-2':
    'Das Python-SDK steuert Reachy 2. Die Softwarelizenz deckt den physischen Roboter nicht ab.',
  'pollen-robotics-reachy-mini':
    'Für SDK und Hardwaredateien gelten unterschiedliche Bedingungen. Das Projekt veranschlagt zwei bis drei Stunden für die Montage des Bausatzes.',
  'poppy-project-poppy-ergo-jr':
    'Die sechs XL-320-Servos und der Raspberry Pi sind getrennt von den Druckteilen aufgeführt.',
  'poppy-project-poppy-humanoid':
    'Das Projekt veranschlagt sieben Stunden Montagezeit für Geübte. Rund 60 % des Referenzbudgets entfallen auf Dynamixel-Motoren.',
  'poppy-project-poppy-torso':
    'Das Projekt plant einen Tag für die Montage des Oberkörpers ein und verlinkt einen Bausatzanbieter. Prüfe dort die aktuelle Verfügbarkeit.',
  'rice-university-xlerobot':
    'Die Basiskalkulation setzt einen Laptop und eine RGB-Kamera am Kopf voraus. Für die beiden Arme, Räder und optionalen Kameras gibt es eigene Bezugsquellen.',
  'roboparty-roboto-origin':
    'Die RPO-Veröffentlichung umfasst mechanische und elektrische Dateien von RoboParty. Wähle vor der Bestellung die passenden V1- oder V2-Bauteile.',
  'roboparty-rp1-roboto-01':
    'RP1 umfasst Zeichnungen, Schaltpläne und Fertigungsdateien. Für Komponenten von Drittanbietern gelten eigene Bedingungen.',
  'robotis-omx-ai': manipulator('OMX'),
  'robotis-omy': manipulator('OMY'),
  'robotis-openmanipulator-x': manipulator('OpenMANIPULATOR-X'),
  'robotis-turtlebot-3-burger': turtlebot3,
  'robotis-turtlebot-3-waffle-pi': turtlebot3,
  'seeed-studio-rebot-arm-b601-dm':
    'Seeed veröffentlicht getrennte Bedingungen für Hardware und Firmware. Verwende für diese Version die DM-Dateien und prüfe vor dem Kauf den Lieferumfang.',
  'source-robotics-parol6':
    'Die aktuelle Hardwarelizenz umfasst Druckteile und Stückliste. Die Platinenfirmware hat eine eigene Lizenz. Für ältere Versionen galten andere Bedingungen.',
  'spin-master-meccanoid-g15-ks':
    'Der ältere Bausatz ist programmierbar. Wiederverwendbare Konstruktionsdateien mit konkreten Lizenzangaben ließen sich nicht bestätigen.',
  'stanford-university-toddlerbot':
    'Für Steuerungssoftware und Mechanik gelten unterschiedliche Bedingungen. Die Onshape- und Druckdateien dürfen nur nicht kommerziell genutzt werden.',
  'the-robot-studio-so-100':
    'Verwende für gedruckte Ersatzteile den STEP-Ordner für SO100. Die aktuellen Teilepreise des gemeinsamen Projekts beziehen sich auf den SO-101.',
  'the-robot-studio-so-101':
    'Der einzelne Folgearm und das System zur Fernsteuerung mit zwei Armen verwenden unterschiedliche Motoren. Die Summen beruhen auf den Stücklisten des Projekts.',
  'uc-berkeley-berkeley-humanoid':
    'Der Trainingscode von Berkeley dient zur Simulation und zum Erlernen von Steuerungsstrategien. Die druckbare Lite-Konstruktion ist ein eigenes Projekt.',
  'uc-berkeley-berkeley-humanoid-lite':
    'Bei der Lite-Version sind Python-Code und Mechanikdateien getrennt lizenziert. Das Zielbudget umfasst gedruckte Getriebe und handelsübliche Bauteile.',
  'university-of-illinois-urbana-champaign-lekiwi':
    'Die beiden Stromversorgungen benötigen unterschiedliche Teile. Die Preise schließen den Druck aus. Das Projekt verbindet Arm und mobile Basis mit LeRobot.',
  'viam-rover-2':
    'Für Rover 2 gibt es bearbeitbare SolidWorks-Teile, Blechzeichnungen, eine STEP-Baugruppe, Platinendaten und eine Stückliste.',
  'waveshare-roarm-m3-s':
    'Für die RoArm-Serie gibt es öffentliche Entwicklungsunterlagen. Die konkrete Lizenz des M3-S bleibt unbestätigt.',
  'waveshare-ugv-rover':
    'Die UGV-Software für Raspberry Pi unterstützt Rover-Konfigurationen. Prüfe, ob die ausgewählte Erweiterungsplatine kompatibel ist.',
  'westwood-robotics-bruce':
    'BRUCE-OP veröffentlicht die Programmierumgebung. Prüfe die Bedingungen für den Roboter und die Antriebe getrennt.',
  'willow-garage-pr2':
    'Die BSD-Lizenz gilt für das Paket zur Inbetriebnahme des PR2. Für weitere ROS-Pakete und die physische Plattform gelten eigene Bedingungen.',
  'willow-garage-turtlebot':
    'Die ROS-Pakete des ursprünglichen TurtleBot stammen aus der Zeit vor ROS 2. Neuere TurtleBot-Modelle haben eigene Repositories.',
  'x-humanoid-tiangong-1-0-lite':
    'Die Tiangong-Ankündigung beschreibt eine offene Plattform. Sie nennt keine Lizenz für diese Lite-Version.',
};

export const buildCostsDe = {
  'alexander-koch-low-cost-robot-arm': 'Etwa 250 US-Dollar für einen Arm',
  'hands-on-robotics-pupper-v3': 'Etwa 2.000 US-Dollar',
  'jess-moss-koch-v1-1': '199 US-Dollar für den Führungsarm, 278 für den Folgearm (US-Teilepreise)',
  'nvidia-jetbot': 'Unter 150 US-Dollar ohne Jetson Nano',
  'open-duck-open-duck-mini-v2': 'Zielwert unter 400 US-Dollar',
  'poppy-project-poppy-humanoid': '8.000–9.000 US-Dollar laut früherer Projektschätzung',
  'rice-university-xlerobot': 'Ab 660 US-Dollar in der Grundausstattung',
  'the-robot-studio-so-101':
    '121,94 US-Dollar für den Folgearm, 229,88 für das Paar (US-Teilepreise)',
  'uc-berkeley-berkeley-humanoid-lite': 'Zielwert unter 5.000 US-Dollar',
  'university-of-illinois-urbana-champaign-lekiwi':
    '482 US-Dollar (12 V) oder 499 US-Dollar (5 V), nur Bauteile zu US-Preisen',
};

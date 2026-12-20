import { getAllRobots } from './robots.js';
import { getRobotDisplayName } from '../utils/seo.js';
const robots = new Map(getAllRobots().allRobots.map((r) => [r.id, r]));
// Editorial pairings, independent of price or ranking.
export const pairs = [
  ['unitree-g1', 'unitree-h1'],
  ['neura-robotics-4ne-1', 'agile-robots-agile-one'],
  ['tesla-optimus', 'figure-figure-03'],
  ['boston-dynamics-atlas', 'agility-robotics-digit'],
  ['apptronik-apollo', 'ubtech-walker-s1'],
  ['boston-dynamics-spot', 'anybotics-anymal'],
  ['unitree-go2', 'unitree-b2'],
  ['the-robot-studio-so-100', 'the-robot-studio-so-101'],
  ['irobot-roomba-j7-plus', 'irobot-roomba-s9-plus'],
].map((ids) => {
  const models = ids.map((id) => robots.get(id));
  if (models.some((r) => !r)) throw new Error('Review model IDs in comparison ' + ids.join(', '));
  const slug = ids.join('-vs-');
  return {
    ids,
    models,
    slug,
    path: '/compare/' + slug + '/',
    name: models.map(getRobotDisplayName).join(' vs. '),
  };
});

// Short German summaries of the catalog descriptions, including configuration limits.
export const pairNotesDe = {
  'unitree-g1':
    'Die Standardversion hat 23 Gelenke, eine Tiefenkamera und 3D-LiDAR. Die maximale Armlast von etwa 2 kg hängt von der Haltung ab. Hände, Rechenleistung und Entwicklungszugang variieren bei den EDU-Ausführungen.',
  'unitree-h1':
    'Der H1 wiegt rund 47 kg und verfügt über 3D-LiDAR und eine Tiefenkamera. Unitree nennt vier Gelenke pro Arm und fünf pro Bein. Eine Gesamtzahl und die Akkulaufzeit fehlen auf der ausgewerteten Seite.',
  'neura-robotics-4ne-1':
    'NEURA entwickelt den humanoiden 4NE-1 für Assistenzaufgaben am Arbeitsplatz und im Haushalt.',
  'agile-robots-agile-one':
    'Agile Robots nennt 174 cm Körpergröße, 69 kg Gewicht und 20 kg Nutzlast. Wie sich diese Last verteilt, bleibt offen. Der Industrieroboter kombiniert modulare Finger mit Kraftsensoren, Kameras und LiDAR.',
  'tesla-optimus':
    'Das Optimus-Programm zielt auf Serienfertigung. Die von Tesla im April 2026 für Fremont genannte Million Roboter pro Jahr beschreibt die geplante Kapazität. Die tatsächliche Stückzahl bleibt offen.',
  'figure-figure-03':
    'Figure 03 ist für Haushalt und Gewerbe gedacht. Figure nennt 61 kg Gewicht und 20 kg Nutzlast. Der Akku lässt sich über Spulen in den Füßen induktiv laden.',
  'boston-dynamics-atlas':
    'Das elektrische Serienmodell von 2026 hat laut Datenblatt 56 Freiheitsgrade und Schutzart IP67. Boston Dynamics unterscheidet zwischen 50 kg kurzzeitig, 30 kg dauerhaft und 20 kg mit einer Hand.',
  'agility-robotics-digit':
    'Digit ist eine Roboterfamilie für den mobilen Materialtransport. Einsätze von Digit 4 und Entwicklungsziele von Digit 5 sind in den jeweiligen Modellprofilen getrennt erfasst.',
  'apptronik-apollo':
    'Beim Apollo beziehen sich 55 lb Hublast und vier Stunden Laufzeit pro Akkupack auf die Vorstellung von 2023. Für Apollo 1 und Apollo 2 müssen die jeweiligen Konfigurationen geprüft werden.',
  'ubtech-walker-s1':
    'UBTECH beschreibt den Einsatz in der Fahrzeugmontage zusammen mit fahrerlosen Transportsystemen. Die Unterlagen erklären Navigation und Integration, enthalten aber keine vollständige Spezifikation des Roboters.',
  'boston-dynamics-spot':
    'Für Inspektionen bietet Spot bis zu 14 kg Nutzlast und Schutzart IP54. Die Gewichtsangaben mit Akku unterscheiden sich zwischen Webseite und Datenblatt. Die Zuordnung zu den einzelnen Revisionen ist offen.',
  'anybotics-anymal':
    'Das Profil umfasst die ANYmal-Familie. Für B, C und D sind vereinfachte ROS-Modelle verfügbar. Für Steuerung und erweiterte Simulation ist eine Mitgliedschaft bei ANYmal Research erforderlich.',
  'unitree-go2':
    'Den Go2 gibt es in den Varianten AIR, PRO, X und EDU. Preis, Nutzlast, Geschwindigkeit, Laufzeit und Entwicklerzugang hängen von der Ausführung ab.',
  'unitree-b2':
    'Der industrielle B2 wiegt mit Akku rund 60 kg. Die Laufzeit hängt von der Last ab. Räder und automatisches Laden sind optional.',
  'the-robot-studio-so-100':
    'Der erste Standard Open Arm kann als Führungs- oder Folgearm zum Aufzeichnen von Demonstrationen in LeRobot dienen. Achte beim Nachbau auf die zur Version passenden Dateien.',
  'the-robot-studio-so-101':
    'Der SO-101 ist ein offener Roboterarm mit sechs Freiheitsgraden für das Training mit Hugging Face LeRobot. Die Stücklisten unterscheiden zwischen einem einzelnen Arm und einem Paar.',
  'irobot-roomba-j7-plus':
    'Der Saugroboter entleert sich an der Clean Base und soll Hindernissen wie Kabeln oder Haustierkot ausweichen. Er ist 3,4 Zoll hoch und 13,3 Zoll breit.',
  'irobot-roomba-s9-plus':
    'Der Roomba s9+ kombiniert ein D-förmiges Gehäuse für die Kantenreinigung mit Raumkartierung und automatischer Entleerung.',
};

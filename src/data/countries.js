// Reviewed company sites. Country codes describe the selected site only.
export const countries = {
  AT: ['Austria', 'Österreich', 'europe'],
  CA: ['Canada', 'Kanada', 'america'],
  CN: ['China', 'China', 'asia'],
  DK: ['Denmark', 'Dänemark', 'europe'],
  FR: ['France', 'Frankreich', 'europe'],
  DE: ['Germany', 'Deutschland', 'europe'],
  JP: ['Japan', 'Japan', 'asia'],
  PL: ['Poland', 'Polen', 'europe'],
  KR: ['South Korea', 'Südkorea', 'asia'],
  ES: ['Spain', 'Spanien', 'europe'],
  CH: ['Switzerland', 'Schweiz', 'europe'],
  GB: ['United Kingdom', 'Vereinigtes Königreich', 'europe'],
  US: ['United States', 'USA', 'america'],
};
export const dach = ['DE', 'AT', 'CH'];
export const countryPath = (code) =>
  '/countries/' + countries[code][0].toLowerCase().replaceAll(' ', '-') + '/';

export function locationMatches(code, region) {
  if (!region) return true;
  if (region === 'DACH') return dach.includes(code);
  return code === region || countries[code]?.[2] === region;
}

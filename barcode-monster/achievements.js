'use strict';

const ACHIEVEMENT_SECTIONS = {
  collection: '収集',
  species: '種族',
  rarity: 'レア度',
  type: '属性',
  battle: '通算バトル',
  streak: '連続バトル',
  tournament: '大会'
};
const COLLECTION_SECTIONS = ['collection', 'species', 'rarity', 'type'];
const existingTitleKeys = { 'battles-100': 'battles', 'streak-10': 'streak' };

function milestones(section, metric, targets, unit, titleFor, descriptionFor, category) {
  return targets.map(target => {
    const key = `${metric}-${target}`;
    return {
      key: existingTitleKeys[key] ?? key, section, metric, target, unit, category,
      title: titleFor(target), description: descriptionFor(target)
    };
  });
}

const ACHIEVEMENTS = [
  ...milestones('collection', 'caught', [1, 10, 25, 50, 100, 250, 500], '体',
    n => `牧場${n}体登録`, n => `異なるJANのモンスターを牧場に${n}体登録する`),
  ...milestones('collection', 'summoned', [10, 50, 100, 250, 500], '体',
    n => `累計${n}体召喚`, n => `異なるJANでモンスターを${n}体召喚する`),
  ...milestones('collection', 'speciesKinds', [10, 30, 60, 100, 119, 126, 147, 189, 225, 243, 261, monsterSpecies.length], '種',
    n => `図鑑${n}種発見`, n => `図鑑で${n}種類のモンスターを発見する`),
  ...speciesByGroup.flatMap(group => {
    const { category } = group[0];
    return [
      ...milestones('species', `category-${group[0].id}`, [1, 10, 25], '体',
        n => `${category}${n}体召喚`, n => `${category}のモンスターを${n}体召喚する`, category),
      ...group.flatMap(({ id, name }) =>
        milestones('species', `species-${id}`, [3], '体',
          n => `${name}${n}体召喚`, n => `${name}を異なるJANで${n}体召喚する`, category))
    ];
  }),
  ...RARITY_TABLE.flatMap(({ key, label }) => {
    const goals = milestones('rarity', `rarity-${key}`, key === 'legend' ? [5, 10] : [1, 5, 25], '体',
      n => `${label}${n}体召喚`, n => `${label}のモンスターを${n}体召喚する`);
    if (key !== 'legend') return goals;
    return [{ key: 'legend', section: 'rarity', metric: 'legend', title: 'レジェンド初召喚',
      description: 'レジェンドを1体召喚する', unit: '体', target: 1 }, ...goals];
  }),
  ...TYPES.flatMap(type => milestones('type', `type-${type}`, [1, 10, 25], '体',
    n => `${type}属性${n}体召喚`, n => `${type}属性のモンスターを${n}体召喚する`)),
  ...milestones('battle', 'battles', [1, 10, 50, 100, 250, 500], '戦',
    n => `通算${n}戦`, n => `バトルを${n}戦終える`),
  ...milestones('battle', 'battleWins', [1, 10, 50, 100], '勝',
    n => `通算${n}勝`, n => `バトルで${n}勝する`),
  ...milestones('battle', 'battleLosses', [10, 50], '敗',
    n => `通算${n}敗`, n => `バトルで${n}敗を記録する`),
  ...milestones('streak', 'streak', [3, 5, 10, 20, 30], '連勝',
    n => `${n}連勝`, n => `1回の連続バトルで${n}連勝する`),
  ...milestones('streak', 'streakBattles', [10, 50, 100], '戦',
    n => `連続バトル通算${n}戦`, n => `連続バトルで計${n}戦を終える`),
  ...milestones('streak', 'streakWins', [10, 50, 100], '勝',
    n => `連続バトル通算${n}勝`, n => `連続バトルで計${n}勝する`),
  ...milestones('tournament', 'tournament-completed', [1, 5, 10], '大会',
    n => `大会を${n}回完走`, n => `大会を最後まで${n}回終える`),
  ...milestones('tournament', 'tournament-wins', [1, 5, 10], '回',
    n => `大会${n}回優勝`, n => `大会で${n}回優勝する`),
  ...[
    ['knockout', 'トーナメント戦'], ['league', '総当たり戦'], ['open', '無差別級'],
    ['rarity', 'レア度別の大会'], ['type', '属性統一戦'], ['species', '種族統一戦']
  ].flatMap(([key, label]) => milestones('tournament', `tournament-${key}`, [1], '回',
    () => `${label} 初優勝`, () => `${label}で優勝する`))
];

const categoryMetrics = new Map(speciesByGroup.map(group => [group[0].category, `category-${group[0].id}`]));

function collectionAchievementCounts(records) {
  const counts = { caught: records.collection.length, summoned: 0, legend: Number(records.summonedLegend) };
  const speciesKinds = new Set();
  for (const row of records.collection) {
    const species = speciesFor(row);
    speciesKinds.add(species.id);
    if (row.imported) continue;
    counts.summoned++;
    const { rarity, type } = generateMonster(row.jan);
    for (const metric of [categoryMetrics.get(species.category), `species-${species.id}`, `rarity-${rarity}`, `type-${type}`]) {
      counts[metric] = (counts[metric] ?? 0) + 1;
    }
  }
  counts.speciesKinds = speciesKinds.size;
  return counts;
}

function achievementProgress(records, sections = Object.keys(ACHIEVEMENT_SECTIONS)) {
  const counts = {
    battles: records.battleCount,
    battleWins: records.battleWins ?? 0,
    battleLosses: records.battleLosses ?? 0,
    streakBattles: records.streakBattles ?? 0,
    streakWins: records.streakWins ?? 0
  };
  if (sections.some(section => COLLECTION_SECTIONS.includes(section))) {
    Object.assign(counts, collectionAchievementCounts(records));
  }
  if (sections.includes('streak')) {
    counts.streak = records.collection.reduce((best, row) => Math.max(best, row.bestStreak ?? 0), 0);
  }
  if (sections.includes('tournament')) {
    for (const [key, value] of Object.entries(records.tournamentTotals ?? {})) counts[`tournament-${key}`] = value;
  }
  return ACHIEVEMENTS.filter(({ section }) => sections.includes(section)).map(achievement => {
    const progress = counts[achievement.metric] ?? 0;
    return { ...achievement, progress, earned: progress >= achievement.target };
  });
}

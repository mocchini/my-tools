/* Original SVG artwork. Each species supplies its own silhouette and colors. */
const monsterGroups = [
  { category: '獣', species: [
    ['ember-fox','ホムラギツネ', `
      <path class="coat" d="M72 70Q83 39 113 40Q104 48 119 48Q118 75 92 82L73 83Z"/>
      <path class="mark" d="M100 45L113 40Q105 50 119 48L114 61L104 57L99 60Z"/>
      <path class="shade" d="M43 65Q63 56 86 71L96 89H79L74 81H54L48 90H33Z"/>
      <path class="coat" d="M19 48L17 24L37 38L56 24L57 51L67 62L47 76L28 73L13 62Z"/>
      <path class="mark" d="M14 62L29 54L39 62L51 53L65 62L46 75H28Z"/>
      <path class="ink" d="M24 52L30 54M44 54L50 51"/><circle class="ink" cx="37" cy="64" r="2"/>
    `],
    ['tide-otter','シオラッコ', `
      <path class="shade" d="M81 78Q103 64 116 70Q110 92 86 92Z"/>
      <ellipse class="coat" cx="65" cy="68" rx="29" ry="26"/>
      <path class="mark" d="M49 75Q56 57 78 61Q89 77 75 91H48Z"/>
      <circle class="shade" cx="24" cy="35" r="9"/><circle class="shade" cx="56" cy="31" r="9"/>
      <ellipse class="coat" cx="40" cy="47" rx="24" ry="18"/>
      <path class="mark" d="M24 50Q32 42 40 48Q52 42 57 50Q53 61 40 62Q27 61 24 50Z"/>
      <path class="mark" d="M59 70Q61 56 73 54Q83 59 84 69Q75 76 59 70Z"/>
      <path class="ink" d="M31 44h1m15 0h1m-9 9h2M69 67l3-7l4 7"/>
    `],
    ['dune-hare','スナミミ', `
      <path class="coat" d="M44 57Q24 39 21 10Q49 21 56 48M58 48Q61 18 83 10Q86 37 73 56"/>
      <path class="mark" d="M32 24Q45 35 48 45M73 25Q67 34 66 44"/>
      <circle class="mark" cx="92" cy="66" r="10"/>
      <path class="shade" d="M51 61Q80 55 91 84L104 89Q104 96 80 96L44 95L33 89Z"/>
      <path class="coat" d="M29 63Q33 46 53 44Q71 47 76 66Q68 83 49 80Q33 78 29 63Z"/>
      <path class="ink" d="M39 61h2m16 0h2M46 70q3 4 6 0"/>
    `],
    ['cloud-yak','クモツノ', `
      <path class="mark" d="M33 46Q15 41 11 23Q29 29 43 28M79 33Q101 33 112 16Q113 40 91 50"/>
      <path class="shade" d="M28 76L27 92H41L47 81M75 80L77 93H93V77"/>
      <path class="coat" d="M18 67Q12 51 25 43Q22 30 42 32Q47 19 62 28Q74 22 84 35Q102 32 105 48Q116 57 103 69L106 83L94 79L87 87L74 82L63 87L48 82L37 86L25 79L16 80Z"/>
      <path class="mark" d="M36 59Q51 55 65 61L63 72Q48 79 36 69Z"/>
      <path class="ink" d="M35 53h2m22 0h2M43 66h2m9 0h2"/>
    `],
    ['moss-boar','コケイノシシ', `
      <path class="shade" d="M42 76L43 94H56L59 80M83 77L87 95H101L101 73"/>
      <path class="coat" d="M12 64L27 61Q29 46 48 41L47 27L67 39Q105 34 112 62L117 66L109 78Q85 89 51 84L32 77L15 78Z"/>
      <path class="mark" d="M29 74Q24 64 33 58Q31 74 44 72Q39 83 29 74Z"/>
      <path class="mark" d="M67 41Q71 25 88 24Q86 37 75 43Q92 29 102 39Q93 50 78 49Z"/>
      <path class="ink" d="M44 59l6-2M18 67l2 3"/>
    `],
    ['sun-mane-lion','タテガミオウ', `
      <path class="shade" d="M69 52Q105 48 110 28Q119 29 117 40Q112 61 92 62L101 83L95 94H81L80 79H58L53 94H35L43 74Z"/>
      <path class="coat" d="M23 28L38 16L54 20L69 17L84 32L83 49L89 60L77 79L59 83L49 94L35 84L19 82L13 65L7 49Z"/>
      <path class="mark" d="M27 44L38 34H62L75 45L71 65L57 74H41L25 63Z"/>
      <path class="ink" d="M32 51l6 2m25-2l-6 2m-12 9h7m-8 5q6 5 12 0"/>
    `],
    ['drum-elephant','ゾウドラム', `
      <path class="shade" d="M38 65L33 92H50L56 76M76 70L81 93H98L96 68"/>
      <path class="coat" d="M40 44Q54 26 80 31Q106 35 112 62Q108 81 84 81H53Z"/>
      <path class="mark" d="M34 32Q14 23 9 45Q8 66 28 75L44 63M63 33Q87 27 90 53Q92 71 70 74L54 58"/>
      <path class="coat" d="M25 45Q32 30 49 31Q66 31 71 47L65 61Q61 72 52 76Q42 81 32 95Q24 97 20 91Q33 74 38 63Q26 59 25 45Z"/>
      <path class="eye" d="M48 61l12-2-4 9Z"/>
      <path class="ink" d="M35 48h3m15 0h3M25 87l6 3"/>
    `]
  ] },
  { category: '虫', species: [
    ['lantern-moth','ヒトモシガ', `
      <path class="coat" d="M59 62Q26 60 8 24Q29 13 52 32L62 48L75 30Q102 13 121 23Q102 61 71 63L86 83Q80 96 65 84Q52 98 38 85Z"/>
      <path class="mark" d="M18 27Q35 26 47 43Q29 42 18 27ZM111 27Q93 25 80 43Q99 43 111 27Z"/>
      <ellipse class="shade" cx="64" cy="64" rx="10" ry="23"/><circle class="mark" cx="64" cy="46" r="10"/>
      <path class="ink" d="M58 40Q48 29 43 29M70 40Q79 28 85 28M61 46h1m5 0h1"/>
    `],
    ['helm-beetle','カブトヨロイ', `
      <path class="ink" d="M34 49L17 41L12 31M31 62L14 65L10 75M40 78L24 90H16M94 49L111 41L116 31M97 62L114 65L118 75M90 78L105 90H113"/>
      <path class="shade" d="M49 42L44 25L62 31L65 12L73 19L71 36L80 29L79 44Z"/>
      <path class="coat" d="M30 61Q31 33 64 35Q98 33 99 61Q97 90 64 94Q31 88 30 61Z"/>
      <path class="mark" d="M35 55Q44 37 64 40Q86 38 94 55Q64 67 35 55Z"/>
      <path class="ink" d="M64 61v32M45 54h2m34 0h2"/>
    `],
    ['kite-dragonfly','カゼトンボ', `
      <path class="mark" d="M56 47L11 20Q0 24 12 36L54 60L13 58Q7 65 16 70L57 66M72 47L117 20Q128 24 116 36L74 60L115 58Q121 65 112 70L71 66"/>
      <path class="coat" d="M52 55L55 80L65 97L73 87L77 55Z"/>
      <path class="ink" d="M57 72l17 1M60 82l11 1"/>
      <path class="shade" d="M43 40Q45 24 64 33Q83 25 86 42Q87 59 64 61Q41 58 43 40Z"/>
      <ellipse class="eye" cx="54" cy="44" rx="6" ry="8"/><ellipse class="eye" cx="75" cy="44" rx="6" ry="8"/>
    `],
    ['drum-cicada','タイコゼミ', `
      <path class="ink" d="M45 46L28 35L18 37M43 58L24 58L14 69M83 45L100 34L111 38M86 58H104L115 70"/>
      <path class="coat" d="M36 56Q38 28 64 26Q91 28 93 55Q89 82 64 96Q40 84 36 56Z"/>
      <path class="mark" d="M42 51Q59 49 61 64L55 87Q36 78 34 63Z M86 51Q69 49 67 64L73 87Q92 78 94 63Z"/>
      <circle class="shade" cx="64" cy="44" r="13"/><path class="mark" d="M59 45l5-6l5 6l-5 5Z"/>
      <circle class="eye" cx="48" cy="37" r="4"/><circle class="eye" cx="80" cy="37" r="4"/>
    `],
    ['ember-ant','ヒバナアリ', `
      <path class="ink" d="M42 53L28 39L32 29M30 51L17 43L11 48M56 71L39 84L31 84M65 76L57 93H48M77 74L89 90H97"/>
      <path class="coat" d="M73 64Q79 44 101 44L96 36Q123 45 120 65Q117 87 95 85Q77 83 73 64Z"/>
      <path class="mark" d="M93 50Q103 45 113 56Q102 58 101 72Q94 70 93 50Z"/>
      <ellipse class="shade" cx="61" cy="68" rx="18" ry="13"/><circle class="coat" cx="35" cy="65" r="19"/>
      <path class="mark" d="M22 69L10 63L14 75L23 78Z"/><path class="ink" d="M34 60l6 3"/>
    `],
    ['jewel-butterfly','ホウセキアゲハ', `
      <path class="coat" d="M61 53Q49 12 11 13Q3 41 34 57Q10 71 31 91Q51 97 63 72Q78 95 101 91Q122 77 96 58Q127 35 117 13Q83 14 66 50Z"/>
      <path class="mark" d="M17 25L33 29L50 51L35 49Z M110 25L93 29L77 51L94 46Z M29 69L43 59L53 69L41 82Z M98 68L84 59L75 71L89 82Z"/>
      <path class="shade" d="M55 48Q65 37 73 49L71 72L64 85L57 73Z"/>
      <path class="ink" d="M61 46L52 34m16 10l9-11M61 53h1m5 0h1"/>
    `],
    ['sickle-mantis','カマギリ', `
      <path class="ink" d="M51 72L30 80L17 92m55-20l23 9l14 12m-58-17l-5 19m24-18l6 18" style="stroke-width:4"/>
      <path class="coat" d="M52 54L31 49L20 28L28 12L43 21L38 32L47 41L56 45M75 51L97 46L109 24L100 10L85 20L91 29L82 42L71 46"/>
      <path class="shade" d="M51 47L75 46L82 69L70 86L62 96L48 74Z"/>
      <path class="mark" d="M44 38L55 23L70 23L82 37L72 50H52Z"/>
      <path class="ink" d="M52 38l5 2m16-2l-5 2M55 62h17m-17 10h16"/>
    `]
  ] },
  { category: '植物', species: [
    ['lotus-toad','ハスガエル', `
      <path class="mark" d="M64 49Q41 49 29 31Q48 24 57 32Q52 18 64 10Q76 21 72 32Q81 23 101 30Q89 48 64 49Z"/>
      <path class="shade" d="M39 65L20 72L14 90H45M89 65L109 72L115 90H83"/>
      <path class="coat" d="M25 66Q24 51 40 49Q46 51 51 56Q64 51 76 56Q83 47 91 50Q104 54 102 69Q98 90 63 91Q31 88 25 66Z"/>
      <path class="ink" d="M37 61h3m48 0h3M51 75q13 7 26 0"/>
    `],
    ['pitcher-maw','ツボカブリ', `
      <path class="shade" d="M59 77Q57 57 25 53Q26 72 51 84M68 86Q72 69 103 65Q100 86 70 89"/>
      <path class="coat" d="M42 46Q42 75 59 92Q76 104 88 81Q94 67 86 47Z"/>
      <path class="mark" d="M45 36Q49 13 78 17Q94 19 99 31Q76 30 62 44Z"/>
      <ellipse class="shade" cx="65" cy="47" rx="27" ry="9"/>
      <path class="mark" d="M45 47l7 10l6-8m12 1l7 8l8-11"/>
      <path class="ink" d="M59 74h2m14 0h2"/>
    `],
    ['cactus-knight','ハリサボ', `
      <path class="coat" d="M37 63Q21 66 20 50L21 39Q25 31 31 40L34 53L44 51M85 63Q104 61 105 46Q105 35 114 38Q121 56 109 70L84 77"/>
      <path class="coat" d="M43 93Q38 74 41 48Q43 30 61 27Q83 27 87 48L88 92Z"/>
      <path class="mark" d="M62 28Q47 27 46 17Q55 10 61 19Q63 7 73 10Q79 18 69 27Z"/>
      <path class="ink" d="M51 60h3m20 0h3M62 69q4 4 8 0M51 78l-2 6m27-6l2 6m-13-7v12"/>
    `],
    ['root-stag','ネッコジカ', `
      <path class="ink" d="M42 51L33 35L17 29M33 35L31 16M35 41L45 24M75 48L86 32L104 27M86 32L94 13M83 37L73 21" style="stroke-width:4"/>
      <path class="mark" d="M17 29L9 19L23 21ZM33 18L25 6L37 9ZM99 27L114 17L109 30ZM92 17L96 5L105 10Z"/>
      <path class="shade" d="M43 73L32 91H52L61 82L69 94H91L78 73Z"/>
      <path class="coat" d="M35 53L22 44Q39 42 50 51L65 48Q83 40 96 43L84 56L77 75L60 84L45 72Z"/>
      <path class="ink" d="M44 59l6 2m22-2l-6 2m-10 11h7"/>
    `],
    ['spore-dancer','ホコリダケ', `
      <path class="shade" d="M50 55Q42 72 38 75L27 61L20 66Q25 87 42 84L38 97H56L63 84L73 97H90L80 81Q99 77 109 62L102 57L82 68L74 53Z"/>
      <path class="coat" d="M15 48Q23 20 55 15Q82 12 112 43L104 57Q68 67 24 60Z"/>
      <path class="mark" d="M29 45Q36 28 57 25Q71 32 55 40Z M77 30Q87 33 94 42L77 44Z"/>
      <path class="ink" d="M45 57h3m28-1h3M59 57q4 4 8 0"/>
      <circle class="mark" cx="21" cy="21" r="4"/><circle class="mark" cx="108" cy="20" r="4"/>
    `],
    ['thorn-rose','イバラローズ', `
      <path class="shade" d="M59 48L70 48L74 88L92 97H33L52 89Z"/>
      <path class="mark" d="M57 76Q35 79 16 63L24 51L40 58L57 70M70 73Q85 56 107 49L113 64Q94 79 70 80"/>
      <path class="coat" d="M37 45Q20 30 32 19Q42 11 52 16Q58 7 74 10Q91 11 99 24Q107 40 90 51Q64 66 37 45Z"/>
      <path class="mark" d="M41 35Q41 24 53 22Q68 17 78 24Q94 26 90 35Q85 47 67 48Q50 47 41 35Z"/>
      <path class="ink" d="M54 34h3m16 0h3M61 40q5 4 9 0m-43 17l2-7m66 9l-1-8"/>
    `],
    ['sunflower-guard','ヒマワリオン', `
      <path class="shade" d="M52 63Q45 75 25 65Q26 85 50 85L39 96H85L75 86Q101 88 109 69Q90 77 77 64Z"/>
      <path class="mark" d="M64 9l10 11l14-4l3 13l17 5l-7 13l10 11l-13 8l-1 14l-17-4l-12 10l-10-10l-15 5l-7-15l-14-7l8-12l-7-14l16-4l3-14l15 4Z"/>
      <circle class="coat" cx="65" cy="48" r="24"/>
      <path class="ink" d="M50 44h4m23 0h4M57 56q8 7 16 0"/>
      <circle class="mark" cx="51" cy="59" r="2"/>
      <circle class="mark" cx="79" cy="59" r="2"/>
    `]
  ] },
  { category: '鉱物', species: [
    ['quartz-hermit','スイショウヤドリ', `
      <path class="ink" d="M46 75L26 81L18 91M61 76L49 94H39M83 75L102 83L111 92M73 77L80 94H91"/>
      <path class="shade" d="M41 48L33 25L48 18L64 46L64 19L79 8L91 25L88 49L103 33L116 39L109 63L87 75L52 73Z"/>
      <path class="coat" d="M31 72L38 56L64 46L88 53L102 69L94 86H43Z"/>
      <path class="mark" d="M38 56l26-10l24 7l-17 11l-28 1Z"/>
      <path class="ink" d="M47 74h3m16 0h3"/>
    `],
    ['basalt-ram','クロイワヒツジ', `
      <path class="shade" d="M34 75L29 93H48L54 77M77 74L80 93H97L99 72"/>
      <path class="coat" d="M22 53L43 38H86L106 52L109 71L90 82H45L24 73Z"/>
      <path class="mark" d="M70 44L88 25L108 28L118 43L110 62L94 66L85 56L93 48L101 51L105 43L99 36L86 42L79 54Z"/>
      <path class="shade" d="M14 51L30 43L53 52L54 72L39 83L20 73L9 66Z"/>
      <path class="ink" d="M24 56l7 2m7 13h5M56 51l5 8l-6 7"/>
    `],
    ['salt-pyramid','シオノカケラ', `
      <path class="coat" d="M13 81L59 15L112 76L67 96Z"/>
      <path class="shade" d="M59 15L112 76L67 96Z"/>
      <path class="mark" d="M28 74L59 27L63 83Z"/>
      <path class="ink" d="M39 66l6-5m6-7l5-5m-5 23l6-2"/>
      <path class="mark" d="M102 16l9 7l-9 8l-9-8ZM22 22l6 6l-6 6l-6-6Z"/>
    `],
    ['lodestone-orb','ジシャクマル', `
      <path class="shade" d="M32 39H13Q4 39 4 50V69Q4 81 16 81H32V68H18V52H32ZM96 39H115Q124 39 124 50V69Q124 81 112 81H96V68H110V52H96Z"/>
      <path class="mark" d="M4 58H18V69H4M124 58H110V69H124"/>
      <circle class="coat" cx="64" cy="58" r="35"/>
      <path class="shade" d="M30 56Q64 75 98 56L95 71Q64 85 33 71Z"/>
      <ellipse class="mark" cx="64" cy="60" rx="15" ry="10"/><circle class="eye" cx="64" cy="60" r="4"/>
      <path class="ink" d="M54 30l4-5m10 4l3-4"/>
    `],
    ['geode-golem','ガランドウイワ', `
      <path class="shade" d="M28 39L15 43L8 67L18 80L33 71L39 51M89 38L107 39L121 64L112 80L96 72L88 58M38 77L31 94L53 94L60 79M74 78L82 94H103L97 77"/>
      <path class="coat" d="M35 27L65 17L94 30L105 62L90 85H37L24 62Z"/>
      <path class="shade" d="M45 38L65 30L86 40L89 63L75 75L49 71L39 57Z"/>
      <path class="mark" d="M50 66L49 53L58 42L65 55L72 39L81 50L77 70Z"/>
      <path class="ink" d="M43 33h2m38 0h2"/>
    `],
    ['crown-diamond','ダイヤモノ', `
      <path class="shade" d="M44 72L25 79L20 94H43L57 80M82 74L101 80L110 94H85L72 81"/>
      <path class="coat" d="M7 43L32 21H96L121 43L64 89Z"/>
      <path class="mark" d="M7 43L32 21L44 43L64 89Z M44 43L64 21L85 43Z M85 43L96 21L121 43L64 89Z"/>
      <path class="ink" d="M11 43h107m-74 0l20 46l21-46M50 55h3m21 0h3M61 62l4 3l4-3"/>
    `],
    ['bullion-brute','キンカイゴン', `
      <path class="shade" d="M15 62l12-14l17 6l1 27l-18 7l-14-7m77-29l17-9l14 16v24l-19 3l-15-11M45 77L36 95H57L64 84M76 82l9 13h21L95 78"/>
      <path class="coat" d="M24 49L46 25H92L109 47L98 79L84 88H44L29 72Z"/>
      <path class="mark" d="M24 49L46 25H92L109 47L84 56H45Z"/>
      <path class="ink" d="M45 67h4m30 0h4M51 77h27m-28-39h35m-28 7h24"/>
    `]
  ] },
  { category: '道具', species: [
    ['kettle-walker','ヤカンプク', `
      <path class="ink" d="M85 43Q111 34 111 60Q108 73 91 70M51 85l-7 11m28-11l7 11" style="stroke-width:5"/>
      <path class="shade" d="M35 52L14 36L8 43Q16 70 36 72Z"/>
      <path class="coat" d="M34 45Q61 35 90 44L97 76Q92 89 62 89Q33 89 27 76Z"/>
      <path class="mark" d="M32 46L43 35H78L91 46Z"/>
      <circle class="shade" cx="61" cy="32" r="6"/>
      <path class="ink" d="M50 62h3m18 0h3M58 73q4 5 8 0"/>
      <path class="ink" d="M41 26q-8-8 2-13m34 10q8-8-2-13"/>
    `],
    ['umbrella-hopper','カサトビ', `
      <path class="shade" d="M61 57H70L70 81Q73 87 85 87L96 90Q83 100 61 94Q53 90 61 80Z"/>
      <path class="coat" d="M8 54Q22 26 61 24L64 14L69 24Q108 27 120 54Q108 46 94 60Q79 49 64 62Q48 49 33 60Q20 48 8 54Z"/>
      <path class="mark" d="M33 59Q41 32 61 24L65 61Q50 49 33 59Z M94 59Q88 36 69 25Q102 28 119 53Q106 47 94 59Z"/>
      <ellipse class="mark" cx="65" cy="69" rx="11" ry="8"/><circle class="eye" cx="65" cy="69" r="3"/>
      <path class="ink" d="M17 16l-5 9m101-9l-5 9"/>
    `],
    ['needle-compass','ミチシルベ', `
      <path class="shade" d="M53 24V11H75V24M86 82L109 92L101 96L80 89"/>
      <path class="coat" d="M37 22H91L108 50L103 75L85 92H42L22 74L20 49Z"/>
      <circle class="mark" cx="64" cy="56" r="27"/>
      <path class="shade" d="M48 73L59 45L80 36L71 66Z"/>
      <path class="eye" d="M59 45L80 36L71 66Z"/><circle class="eye" cx="64" cy="56" r="3"/>
      <path class="ink" d="M37 52h2m51 2h2m-28 22v2"/>
    `],
    ['ribbon-shears','ハサミリボン', `
      <path class="mark" d="M64 56L30 20L19 10L22 30L51 62M64 56L96 20L109 10L106 30L78 63"/>
      <path class="coat" fill-rule="evenodd" d="M66 48Q88 51 91 66Q111 53 120 67Q127 89 105 94Q91 97 79 82L66 69L52 82Q41 98 24 93Q8 88 10 72Q12 56 37 66Q42 52 66 48ZM28 71Q14 75 25 85Q35 91 44 78Q35 68 28 71ZM100 71Q91 69 87 78Q96 90 105 85Q115 78 100 71Z"/>
      <circle class="shade" cx="65" cy="59" r="7"/><circle class="eye" cx="65" cy="59" r="2"/>
      <path class="ink" d="M46 60h3m31 0h3"/>
    `],
    ['bell-tumbler','カネコロ', `
      <path class="ink" d="M50 29Q49 10 64 10Q78 10 77 29" style="stroke-width:5"/>
      <path class="coat" d="M22 67Q34 58 36 41Q39 25 64 25Q90 25 93 40Q95 57 108 68L112 78L96 85H34L16 78Z"/>
      <path class="mark" d="M17 76Q66 83 111 76L106 85Q63 95 21 85Z"/>
      <path class="shade" d="M57 86H73Q74 98 65 98Q55 98 57 86Z"/>
      <path class="ink" d="M47 51h5m25 0h5M58 64q6 5 12 0M19 44l-7-5m97 5l7-5"/>
    `],
    ['wandering-sword','ツルギムシャ', `
      <path class="shade" d="M57 72L49 93H66L71 79M79 75L92 91H107L96 75"/>
      <path class="coat" d="M68 10L88 24L82 37L59 63L50 57L59 35Z"/>
      <path class="mark" d="M68 10L70 34L54 60L50 57L59 35Z"/>
      <path class="shade" d="M36 61L50 49L64 61L82 69L73 79L59 70L50 87L40 88L36 78L45 68Z"/>
      <path class="coat" d="M19 49L30 39L44 45L46 64L36 74L17 68Z"/>
      <path class="ink" d="M23 55h3m9 0h3m53-15l13-12m-6 21l18-2"/>
    `],
    ['spellbook-flap','マホン', `
      <path class="shade" d="M49 72L39 94H53L63 81m15-8l9 21h16L91 75"/>
      <path class="coat" d="M14 28Q38 18 63 35Q89 17 114 29L122 74Q93 64 64 84Q38 65 8 75Z"/>
      <path class="mark" d="M17 25Q41 17 63 35V77Q35 61 13 70Z M63 35Q87 17 111 25L116 68Q89 61 63 77Z"/>
      <path class="ink" d="M25 44l18 4m-20 7l16 3m48-14l14-3m-13 13l15-4m-49 4h3m12 0h3M58 63q4 3 9 0"/>
    `]
  ] },
  { category: '精霊', species: [
    ['wisp-tail','ヒノオバケ', `
      <path class="coat" d="M16 76Q33 75 41 56Q36 35 57 26Q63 21 64 8Q85 11 80 33Q107 31 112 54Q116 83 88 90Q60 97 43 86Q24 91 16 76Z"/>
      <path class="mark" d="M32 79Q44 75 50 63Q63 83 80 78Q95 74 108 61Q109 79 89 88Q61 96 43 86Z"/>
      <path class="ink" d="M61 51h2m21 0h2m-13 9q3 5 6 0"/>
      <path class="mark" d="M20 46Q17 39 26 28Q33 38 29 43ZM107 24Q105 16 110 12Q119 23 111 28Z"/>
    `],
    ['rain-veil','シグレヒメ', `
      <path class="mark" d="M12 69Q31 64 37 49L47 65L36 85L25 91L24 78ZM116 69Q97 64 91 49L81 65L92 85L103 91L104 78Z"/>
      <path class="coat" d="M28 48Q45 42 45 29Q49 13 64 9Q79 13 83 29Q83 42 100 48L90 51Q93 65 86 78L75 73L64 88L53 73L42 78Q34 62 38 51Z"/>
      <path class="shade" d="M48 46Q50 34 64 32Q78 34 80 46L71 56H57Z"/>
      <path class="eye" d="M54 44h6m8 0h6"/>
      <path class="mark" d="M64 91l5 6l-5 5l-5-5Z"/>
    `],
    ['echo-mask','コダマメン', `
      <path class="shade" d="M28 67Q16 45 25 21Q38 28 45 43M83 43Q97 26 104 21Q113 46 100 67"/>
      <path class="coat" d="M31 36L49 25L64 28L79 25L97 36L102 60L88 79L64 94L40 79L26 60Z"/>
      <path class="mark" d="M30 56L57 46L50 62L37 66ZM98 56L71 46L78 62L91 66ZM64 61L76 74L64 84L52 74Z"/>
      <path class="ink" d="M41 57l8-3m38 3l-8-3m-19 20h8"/>
    `],
    ['moon-ribbon','ツキノオビ', `
      <path class="coat" d="M67 15Q31 13 20 44Q7 77 38 92Q68 106 91 80Q74 84 63 75Q48 65 50 48Q51 29 67 15Z"/>
      <path class="shade" d="M17 59Q39 82 62 82L92 80Q72 102 44 93Q21 86 17 59Z"/>
      <path class="mark" d="M81 48L89 20L98 40L118 49L97 57L87 74Z"/>
      <path class="ink" d="M33 52l5 3m-5 12l7 1"/>
      <circle class="mark" cx="105" cy="77" r="4"/>
    `],
    ['wind-knot','ムスビカゼ', `
      <path class="coat" d="M64 46Q29 9 12 36Q-1 59 23 70Q42 78 61 58Q89 89 109 73Q130 57 114 36Q98 18 64 46Z M48 47Q26 29 22 44Q19 58 33 56Q41 56 48 47Z M80 52Q101 68 107 56Q113 42 98 42Q88 43 80 52Z" fill-rule="evenodd"/>
      <path class="shade" d="M53 65L44 91L54 98L66 70L75 96L87 91L76 62Z"/>
      <circle class="mark" cx="65" cy="55" r="13"/>
      <path class="ink" d="M59 53h1m9 0h1m-8 7q3 3 6 0"/>
    `],
    ['flake-sprite','ユキノカケラ', `
      <path class="mark" d="M63 8l9 15v10l17-11l18 1l-8 16l-15 8l19 7l9 16l-18 3l-15-7l2 19l-10 15l-12-13l-2-18L42 82l-19 1l6-16l13-11l-20-4L10 37l18-5l18 7V21Z"/>
      <path class="coat" d="M64 31L88 51L74 77L49 74L38 52Z"/>
      <path class="ink" d="M52 51h4m17 0h4M59 63q6 4 11 0m-6-42v10m23 21l12 5m-55-4l-13 7m29 16v12"/>
    `],
    ['bolt-sprite','イナズマコ', `
      <path class="shade" d="M74 14L102 9L85 31L119 33L90 52L105 61L70 88L55 96L63 65L38 67Z"/>
      <path class="coat" d="M53 18L81 18L69 39L87 39L61 62L81 60L52 99L54 74L28 78L42 54L17 55Z"/>
      <path class="mark" d="M27 22l12 6l-10 11l-8-6ZM104 76l12 5l-15 13l-5-10Z"/>
      <path class="ink" d="M44 47l5 1m16-2l-5 2M47 61l8 3l5-5"/>
    `]
  ] },
  { category: 'ドラゴン族', species: [
    ['crater-wyrm','クレータードラ',`
      <path class="shade" d="M65 67Q87 68 111 48Q120 55 111 68L94 82L113 87Q113 94 94 93L65 88Z"/>
      <path class="mark" d="M60 49L77 16L84 37L104 26L94 53L75 70Z"/>
      <path class="coat" d="M61 52Q81 56 85 75L80 89H69L67 78L55 78L53 91H38L32 74Z"/>
      <path class="shade" d="M20 40L18 17L38 31L52 13L56 38Z"/>
      <path class="coat" d="M15 43Q27 29 50 32L65 46L54 68L24 69L11 61Z"/>
      <path class="mark" d="M11 60L51 57L54 66L25 72Z"/><path class="ink" d="M24 49h2m19-3l6 3"/>
    `],
    ['river-serpent','ウズナガ',`
      <path class="coat" d="M21 61Q4 86 38 93Q75 101 99 79Q117 58 96 52Q81 49 68 68Q56 85 40 81Q32 79 40 69Z"/>
      <path class="shade" d="M41 85Q61 86 79 65Q91 54 102 61Q82 66 81 77Q67 95 40 91Z"/>
      <path class="mark" d="M100 57Q111 42 126 49L119 59L124 70Q110 70 100 57Z"/>
      <path class="mark" d="M23 43L11 19L33 34L44 12L49 38Z"/>
      <path class="coat" d="M13 45L29 34L49 37L61 50L52 65L30 71L12 63Z"/>
      <path class="ink" d="M24 47l4 1m15-2l5 3M15 59q12 5 27 0"/>
    `],
    ['sail-drake','ホバネドラ',`
      <path class="mark" d="M62 57Q38 16 5 19Q13 34 9 50Q33 42 44 64L62 75ZM62 57Q83 16 122 12Q120 29 126 41Q101 39 85 61L64 75Z"/>
      <path class="shade" d="M49 65L36 83L22 88L31 96L66 88Q85 81 77 66Z"/>
      <path class="coat" d="M54 49L59 27L67 39L77 28L78 45L94 53L83 67L69 69L63 85L48 78Z"/>
      <path class="ink" d="M68 46l5 3m5 5l7 1M18 26l30 30m62-36L82 52"/>
    `],
    ['crown-dragon','カンムリリュウ',`
      <path class="shade" d="M40 71L22 87H43L57 75M83 71L105 88H84L72 77"/>
      <path class="coat" d="M45 43Q33 63 40 81L53 94H74L90 77Q94 55 81 43Z"/>
      <path class="mark" d="M50 71L61 59L78 65L79 83L65 92L50 85Z"/>
      <path class="mark" d="M29 49L22 22L39 30L47 10L59 25L73 8L82 28L103 16L97 48Z"/>
      <path class="coat" d="M29 40L51 31L81 30L99 43L99 59L78 72L48 67L26 55Z"/>
      <path class="ink" d="M37 47h5m41-2h5M55 57l9 6l10-7"/>
    `],
    ['coil-dragon','マキトグロ',`
      <path class="coat" d="M100 37Q130 61 109 81Q92 102 55 94Q21 90 27 74Q35 56 60 61Q78 68 67 83L51 80Q57 72 46 74Q42 79 57 83Q101 87 100 67Q98 57 87 55Z"/>
      <path class="mark" d="M81 22L92 9L109 26L121 23L116 43L98 51Z"/>
      <path class="coat" d="M100 33Q95 16 78 15L60 24L42 24L44 48L62 57L83 56L101 49Z"/>
      <path class="mark" d="M43 42L64 39L80 44L87 52L64 58L45 50Z"/>
      <path class="ink" d="M65 31l8 3M49 34h3m37 35l9 4m-18 9l3 10"/>
    `],
    ['iron-wing-dragon','ヨロイドラゴン', `
      <path class="mark" d="M64 56L68 16L81 34L105 26L98 48L117 47L100 63L79 73Z"/>
      <path class="shade" d="M75 68Q104 71 121 56Q123 83 88 91L60 87Z"/>
      <path class="coat" d="M38 52Q59 46 75 61L89 81L83 94H67L65 83H55L51 94H36L39 79Z"/>
      <path class="mark" d="M27 47L15 26L35 34L48 19L55 42L50 60Z"/>
      <path class="coat" d="M12 47L33 35L53 43L65 55L52 72H23L10 65Z"/>
      <path class="shade" d="M10 63L32 60L62 54L52 72L23 72Z"/>
      <path class="ink" d="M28 48h4m12 2h4m9 25l10 4"/>
    `],
    ['three-head-drake','ミツクビリュウ', `
      <path class="shade" d="M70 68Q94 57 112 77L121 88L97 93L78 87M42 72L26 92H49L57 83M70 79L79 94H98L85 76"/>
      <path class="coat" d="M42 66Q60 54 80 68L91 84L68 94L43 86L34 78Z"/>
      <path class="coat" d="M44 71L22 51L9 49L8 32L18 23L36 28L44 43L49 65M58 69L53 41L48 28L56 9L72 16L78 32L70 65M73 70L86 46L87 32L104 21L118 30L120 44L106 51L82 75"/>
      <path class="mark" d="M10 41l25-5l3 12l-15 4ZM54 25l18 3l2 9l-17 3ZM96 34l21 3l3 8l-15 7Z"/>
      <path class="ink" d="M21 33h2m38-11h2m42 10h2"/>
    `]
  ] },
  { category: 'ゾンビ族', species: [
    ['grave-hand','ハカツカミ',`
      <path class="shade" d="M13 89L29 76L49 80L61 67L82 68L98 75L118 89L109 96H22Z"/>
      <path class="coat" d="M42 82L39 62L25 48Q22 38 30 36Q35 35 43 45L44 18Q47 9 54 13L59 41L66 18Q75 12 78 21L75 49L87 35Q96 32 98 41L87 65L78 71L81 87Z"/>
      <path class="mark" d="M43 64L82 56L84 63L47 75Z"/>
      <path class="ink" d="M54 52h2m16-3h2M59 79l4 4l5-7"/>
    `],
    ['bandage-walker','マキマミー',`
      <path class="shade" d="M41 64L23 71L15 62L25 52L44 50M87 63L107 53L116 62L104 74L86 77M43 78L38 94H54L61 83M75 80L82 94H99L87 77"/>
      <path class="coat" d="M37 48Q36 29 46 19Q64 8 81 14Q96 25 91 47L96 72L84 86L53 87L33 75Z"/>
      <path class="shade" d="M36 38L91 26L93 47L39 57Z"/>
      <path class="mark" d="M37 56L90 45L93 54L40 67ZM37 68L94 57L96 67L43 80ZM36 31L84 18L90 25L37 40Z"/>
      <path class="eye" d="M50 43h4m22-5h4"/>
    `],
    ['bone-hound','ホネヌスミ',`
      <path class="ink" style="stroke-width:5" d="M41 61L71 65L105 59L117 45M54 72L45 93H34M82 70L89 91H102"/>
      <path class="mark" d="M49 57L69 50L100 52L110 67L95 76L72 74L53 66ZM64 57l3 12m12-14l1 15m12-14l-1 13"/>
      <path class="coat" d="M39 38L37 20L49 26L56 42L55 60L39 72L18 71L10 64L14 55L25 52L28 40Z"/>
      <path class="shade" d="M31 55Q32 47 40 48Q47 49 45 56L37 61Z"/><path class="ink" d="M17 65h12m-8 0v5"/>
    `],
    ['patchwork-head','ツギハギラ',`
      <path class="shade" d="M29 45L9 52L12 62L29 64M99 47L119 53L118 65L98 67M38 78L27 94H50L59 83M75 80L81 94H105L94 78"/>
      <path class="coat" d="M26 33L38 16L72 12L94 24L104 48L101 76L83 90L48 88L28 72Z"/>
      <path class="mark" d="M28 34L38 16L63 13L56 37L38 45Z"/>
      <ellipse class="mark" cx="79" cy="46" rx="9" ry="11"/>
      <path class="ink" d="M43 50l5 5m-4 1l5-7m30-5h2M48 71l33-3M58 67v8m13-9v7M57 23l8 2m-11 7l7 3"/>
    `],
    ['grave-bloom','ハカバネ',`
      <path class="shade" d="M28 90Q15 75 35 75Q42 56 59 68Q77 52 87 72Q111 68 112 91Z"/>
      <path class="mark" d="M62 38Q32 37 29 18Q50 12 60 25Q66 5 91 10Q92 27 72 37Z"/>
      <path class="coat" d="M41 29L77 28L93 45L90 77L79 88L47 88L35 74L34 46Z"/>
      <path class="shade" d="M49 45Q58 42 60 51Q56 60 46 57Q41 50 49 45ZM71 48Q82 41 86 52Q84 61 73 59Z"/>
      <path class="mark" d="M55 70h26v12H55Z"/><path class="ink" d="M64 70v10m9-10v10M60 61l3 3l3-3"/>
    `],
    ['stitch-zombie','ヨロヨロゾンビ', `
      <path class="shade" d="M44 76L37 95H54L61 83M70 81L81 95H99L91 78"/>
      <path class="coat" d="M42 48L22 54L9 67L18 75L36 66L44 78L69 86L91 76L96 63L115 56L120 44L110 38L95 49L83 50Z"/>
      <path class="mark" d="M26 44L32 22L51 13L71 19L82 34L73 55L55 65L36 55Z"/>
      <path class="ink" d="M39 39l6 3m15-4h6M43 51l6-4l8 4l6-5M43 64l27 9m-16-9l-5 8m14-5l-5 8"/>
    `],
    ['rib-skeleton','ホネガシャ', `
      <path class="ink" d="M48 50L30 65L16 72m62-22l24 15l12 7M55 73L47 89H32m43-16l13 16h14M65 48V81" style="stroke-width:5"/>
      <path class="mark" d="M38 34Q39 15 59 11Q85 7 92 29L87 46L75 50L74 60H55L51 48L42 45Z"/>
      <path class="shade" d="M48 32q5-5 12 0l-2 9h-7ZM70 31q7-5 13 0l-4 9h-7Z"/>
      <path class="mark" d="M49 56Q63 64 81 55L82 64Q66 77 48 66Z"/>
      <path class="ink" d="M55 49h19m-13 0v5m7-5v5M60 67v6m10-6v7"/>
    `]
  ] },
  { category: '魚族', species: [
    ['sawfin-shark','ノコバザメ', `
      <path class="shade" d="M84 48L116 26L108 51L122 77L85 66Z"/>
      <path class="mark" d="M43 43L65 17L72 45Z"/>
      <path class="coat" d="M12 54L34 40Q60 29 87 45L104 57L90 70Q54 87 26 71L7 68L12 62L5 59Z"/>
      <path class="mark" d="M11 60L42 64Q65 68 93 62L91 69Q54 87 26 71L7 68L12 62Z"/>
      <path class="shade" d="M56 63L77 67L64 86L51 82Z"/>
      <path class="ink" d="M27 51l7-2m10 0l-2 8m7-7l-2 8M16 65l5 2l5-2l5 3"/>
    `],
    ['pin-puffer','ハリマルフグ', `
      <path class="shade" d="M90 47L117 36L112 51L122 65L92 69Z"/>
      <path class="coat" d="M27 45L21 29L37 34L43 15L54 27L68 12L74 30L93 22L91 41L107 45L97 56L109 72L91 77L88 94L71 84L57 99L49 84L31 91L33 77L16 73L24 61L12 50Z"/>
      <path class="mark" d="M27 64Q57 43 97 63Q94 80 67 84Q38 85 27 64Z"/>
      <path class="ink" d="M37 45h4m27 0h4M42 71l3 4m34-7l-3 4"/>
      <ellipse class="shade" cx="52" cy="58" rx="8" ry="5"/>
    `],
    ['beacon-angler','チョウチンボウ', `
      <path class="ink" d="M59 42Q51 13 30 16Q17 17 16 29" style="stroke-width:4"/>
      <circle class="mark" cx="16" cy="33" r="7"/><circle class="eye" cx="14" cy="31" r="2"/>
      <path class="mark" d="M92 56L116 45L113 58L120 73L90 72Z"/>
      <path class="coat" d="M16 68Q18 42 43 37Q68 30 94 47Q109 61 92 78Q70 93 33 88L13 80Z"/>
      <path class="shade" d="M15 65L46 59L60 70Q48 87 28 83L14 79Z"/>
      <path class="eye" d="M22 66l5 7l5-9l6 7l6-8"/>
      <circle class="mark" cx="38" cy="51" r="5"/><circle class="ink" cx="37" cy="51" r="1"/>
      <path class="mark" d="M72 61Q91 63 91 76Q78 74 72 61Z"/>
    `],
    ['kite-ray','ヒラトビエイ', `
      <path class="shade" d="M61 70Q73 77 88 83Q100 86 110 79Q111 92 88 94L60 86Z"/>
      <path class="coat" d="M8 45Q36 49 51 29L64 20L78 30Q95 47 120 43L108 70L86 71L64 87L42 72L21 71Z"/>
      <path class="mark" d="M12 49Q31 56 51 43L46 63L26 68ZM116 48Q97 54 78 43L83 63L103 68Z"/>
      <path class="shade" d="M64 29L72 42L64 52L56 42Z"/>
      <path class="ink" d="M49 52h4m23 0h4M57 64q7 5 14 0"/>
    `],
    ['brocade-carp','ニシキナガレ', `
      <path class="mark" d="M71 76Q91 72 106 42Q118 49 108 66L121 70Q105 90 76 93Z"/>
      <path class="shade" d="M58 37Q72 35 89 46L95 57L82 66Z"/>
      <path class="coat" d="M25 30Q43 23 61 34Q78 44 75 61Q68 78 82 76L91 83Q78 99 57 91Q40 87 41 68Q43 56 30 59Q18 58 13 46Z"/>
      <path class="mark" d="M24 33Q44 25 53 34L55 42L44 49L38 42L24 45ZM50 57Q61 53 75 58L70 71L59 75L53 69Z"/>
      <path class="ink" d="M25 47h3M14 49q-7 1-8 6m11 0q-4 3-3 8"/>
    `],
    ['bullet-tuna','マグロダッシュ', `
      <path class="shade" d="M91 50L118 25L112 51L122 75L92 66Z M44 44L62 22L76 43 M61 66L83 70L68 85Z"/>
      <path class="coat" d="M9 62L27 44Q55 33 84 46L103 58L92 72L47 82L24 76Z"/>
      <path class="mark" d="M22 67Q58 72 92 55L100 60L92 72L46 83L24 77Z"/>
      <path class="ink" d="M26 56h4m14 1l-3 9M12 63l9 1m55-22l4-6m5 9l4-6"/>
    `],
    ['reef-clownfish','クマノハナビ', `
      <path class="mark" d="M88 54L111 39L123 43L117 62L123 75L109 82L90 70Z"/>
      <path class="coat" d="M12 60Q22 34 53 35L70 23L85 38Q102 46 99 65Q96 86 66 89Q32 94 12 71Z"/>
      <path class="mark" d="M35 38L47 36Q37 62 51 86L39 87Q24 69 35 38ZM66 35L78 31Q71 61 83 84L71 88Q59 66 66 35Z"/>
      <path class="ink" d="M23 58h3m-11 10q6 4 11 2"/>
      <circle class="mark" cx="12" cy="26" r="4"/>
      <circle class="mark" cx="23" cy="17" r="3"/>
    `]
  ] },
  { category: '鳥族', species: [
    ['sickle-falcon','カマバネ', `
      <path class="coat" d="M60 65Q22 64 7 34Q39 45 56 44Q34 33 26 14Q56 37 67 47Q85 31 120 26Q114 48 91 59L74 66Z"/>
      <path class="mark" d="M16 42Q43 49 63 45L62 56Q39 60 16 42ZM75 54Q96 35 113 33Q106 46 87 55Z"/>
      <path class="shade" d="M55 65L41 91L62 84L75 94L76 68Z"/>
      <path class="coat" d="M58 51Q75 36 91 47L107 54L97 64L85 65Q80 82 67 83L52 73Z"/>
      <path class="mark" d="M96 52L107 54L104 66L97 62Z"/>
      <path class="ink" d="M83 53l6 1"/>
    `],
    ['hush-owl','シジマフクロウ', `
      <path class="shade" d="M26 58Q14 73 22 90L37 84M96 58Q111 72 103 90L89 86M43 86L37 97H55L60 89M72 88L76 97H93L87 86"/>
      <path class="coat" d="M26 41L22 19L43 34Q64 23 83 34L103 18L101 44Q111 70 90 89Q64 102 35 88Q17 71 26 41Z"/>
      <path class="mark" d="M33 45Q48 35 64 48Q81 34 96 46Q105 67 84 73Q71 77 64 66Q54 78 38 71Q25 64 33 45Z"/>
      <circle class="shade" cx="47" cy="56" r="10"/><circle class="shade" cx="81" cy="56" r="10"/>
      <circle class="eye" cx="50" cy="52" r="2.5"/><circle class="eye" cx="84" cy="52" r="2.5"/>
      <path class="mark" d="M59 66L69 65L65 75Z"/><path class="ink" d="M47 83l4 3m13-4l4 3m12-5l4 3"/>
    `],
    ['spear-heron','ヤリクチサギ', `
      <path class="ink" d="M63 75L55 87L60 97H46M78 75L82 87L73 97H88" style="stroke-width:3.5"/>
      <path class="coat" d="M24 58Q34 63 59 58Q74 54 58 42Q43 33 51 20Q61 10 78 19L87 32L76 39Q64 33 67 39Q100 56 91 71Q85 81 63 79L36 74Z"/>
      <path class="mark" d="M75 27L122 37L79 39Z"/>
      <path class="shade" d="M37 66Q62 55 86 62Q74 77 55 74Z"/>
      <path class="ink" d="M65 26h3M18 87h16m58 0h17m-97 7h13"/>
    `],
    ['trail-rhea','ドタバシリ', `
      <path class="ink" d="M57 74L51 84L36 92H22m55-19l12 12l16 9h12" style="stroke-width:5"/>
      <path class="mark" d="M25 59L8 42L39 45L21 32L58 45Z"/>
      <path class="coat" d="M22 61Q42 39 70 47Q78 50 82 40L82 29Q86 16 103 23Q113 30 112 40L99 48L96 62Q89 84 63 84Q35 85 22 61Z"/>
      <path class="mark" d="M86 26L81 11L91 17L95 5L103 20M109 32L123 38L113 43L103 39Z"/>
      <path class="shade" d="M35 60Q47 50 65 56L69 65L53 75Z"/>
      <path class="ink" d="M99 32h2"/>
    `],
    ['sled-penguin','ヒレペン', `
      <path class="shade" d="M49 72L38 91L58 96L70 84M79 72L84 94H100L94 81"/>
      <path class="coat" d="M32 52Q33 26 47 17Q64 6 84 18Q99 29 96 52Q92 58 100 68L114 79L108 86L88 81L75 90Q48 96 30 77L16 83L14 74Z"/>
      <path class="mark" d="M46 44Q49 34 61 41Q72 31 83 45L82 54Q96 72 76 86Q52 91 39 75Q35 62 46 52Z"/>
      <path class="mark" d="M57 50L74 48L67 59Z"/>
      <path class="ink" d="M50 46h2m25-2h2M8 93h21m77 0h14"/>
    `],
    ['fan-peacock','オウギクジャク', `
      <path class="coat" d="M56 79L18 75L8 60L11 44L21 36L20 23L34 17L44 19L51 8L65 11L77 9L88 20L100 16L110 28L108 40L120 47L122 62L109 76L70 80Z"/>
      <path class="mark" d="M31 60Q15 53 19 45Q32 40 42 53L62 76Z M49 44Q36 18 49 21Q65 22 64 64Z M77 28Q84 18 92 29Q93 43 73 64Z M99 52Q109 43 113 55Q110 66 79 73Z"/>
      <path class="shade" d="M59 58L58 43L64 35L72 38L79 48L71 53L72 73L85 86L73 96H53L47 86Z"/>
      <path class="ink" d="M67 46h2M62 39l-4-9m10 8l3-9m-14 64l-5 4m19-4l5 4"/>
    `],
    ['dawn-rooster','アサナキドリ', `
      <path class="shade" d="M42 59Q28 27 12 30Q2 45 22 64L10 58Q9 73 38 80M57 78L46 92H30m43-12l6 11h16"/>
      <path class="coat" d="M32 68Q38 49 54 50L61 32Q65 21 80 24Q97 29 98 42L113 48L98 56L89 53L84 72Q79 88 56 86Q38 85 32 68Z"/>
      <path class="mark" d="M65 26L64 14L71 8L80 17L88 10L96 17L91 30Z M66 57Q55 57 47 70Q65 82 76 66Z"/>
      <path class="ink" d="M82 37h3m14 11h10M84 55q4 14 11 5"/>
    `]
  ] },
  { category: '幽霊族', species: [
    ['sheetspecter','シーツノッポ', `
      <path class="coat" d="M21 86Q38 63 38 39Q39 18 64 9Q89 16 91 40Q96 67 110 83L95 94L81 83L68 98L55 86L42 95L29 84Z"/>
      <path class="shade" d="M31 80Q43 65 45 49Q47 67 56 83L42 95L29 84Z M70 89Q81 67 83 53Q90 74 96 87L95 94L81 83L68 98Z"/>
      <path class="mark" d="M31 63Q15 61 10 47Q25 51 36 49M94 51Q109 51 119 42Q116 60 101 65"/>
      <ellipse class="shade" cx="55" cy="44" rx="5" ry="9"/><ellipse class="shade" cx="73" cy="43" rx="5" ry="9"/>
      <path class="ink" d="M60 62q5-4 10 0"/>
    `],
    ['mirror-phantom','カガミウツロ', `
      <path class="mark" d="M60 13L69 5L77 13L88 11L91 23L106 27L105 43L116 56L106 68L105 85L89 85L82 99L67 94L53 100L44 88L26 86L26 72L14 61L23 47L21 33L36 28L41 16Z"/>
      <path class="shade" d="M63 19Q96 20 100 53Q104 85 72 91Q38 94 31 64Q25 36 52 24Z"/>
      <path class="coat" d="M46 72Q50 60 49 50Q49 35 65 32Q81 32 85 50Q88 65 77 70L82 75L73 82L65 74L56 83Z"/>
      <path class="eye" d="M57 52h4m12 0h4"/>
      <path class="ink" d="M29 14l-5 13M17 23l17-5m79 62l10 9"/>
    `],
    ['shadow-step','カゲヌケ', `
      <path class="shade" d="M9 83Q46 71 47 62Q33 49 44 39Q54 28 57 20L72 26Q81 12 91 10L94 29Q112 34 111 49Q111 68 91 73Q94 83 117 87L105 96L74 91L58 98L24 95Z"/>
      <path class="coat" d="M22 85Q55 78 65 61Q58 52 61 43Q67 32 82 34Q101 34 103 48Q104 59 87 64L78 84L59 92Z"/>
      <path class="eye" d="M70 46l5 3m16-3l-5 3"/>
      <path class="ink" d="M9 64l12-6m-5 12l14-5M91 95h18"/>
    `],
    ['ink-apparition','シミワラシ', `
      <path class="coat" d="M19 72L32 62L22 49L38 44L33 30L49 33L48 17L62 28L75 16L79 32L94 26L91 41L111 45L100 55L114 64L98 73L104 92L87 90L76 101L64 90L49 101L44 87L28 94L31 80Z"/>
      <path class="mark" d="M33 64Q40 48 61 45Q87 41 99 64Q89 70 83 79L77 92L66 86L58 92L52 82Q38 77 33 64Z"/>
      <path class="ink" d="M46 59h8m27 0h8M55 72l7 5l5-5l6 5l6-4"/>
      <circle class="shade" cx="18" cy="31" r="5"/><circle class="mark" cx="110" cy="24" r="4"/><circle class="shade" cx="114" cy="90" r="4"/>
    `],
    ['keyhole-haunt','カギアナゴースト', `
      <path class="shade" d="M21 83V49Q19 16 51 8Q76 2 97 21Q107 34 106 54V84L94 96L69 92L51 100L37 91Z"/>
      <path class="coat" d="M30 76V48Q29 22 54 16Q77 11 93 29Q98 37 98 49V78L85 89L69 85L50 93Z"/>
      <path class="mark" d="M43 47Q43 26 63 26Q83 26 84 45Q84 56 74 60L82 77H46L54 60Q43 56 43 47Z"/>
      <path class="ink" d="M53 45l4-3m13 0l4 3M59 60h10"/>
      <path class="mark" d="M100 60L112 54L120 64L113 71L119 80L108 83L103 74Z"/>
    `],
    ['portrait-visitor','ヌケガク', `
      <path class="mark" d="M20 17L109 13L116 83L103 96L25 93L12 78Z"/>
      <path class="shade" d="M29 26L98 23L103 77L92 84L33 82L25 74Z"/>
      <path class="coat" d="M35 72Q48 60 47 45Q46 32 63 32Q79 30 86 45Q93 60 83 63L100 68L104 86L87 79L74 91L63 82L49 91L51 77Z"/>
      <path class="eye" d="M58 49h3m12 0h3"/>
      <path class="ink" d="M6 38l9-6m98 9l9-5m-57 27q5 4 10-2"/>
    `],
    ['phantom-ship','ユウレイホマル', `
      <path class="shade" d="M9 62L32 70L111 61L119 75L104 87L38 95L19 84Z"/>
      <path class="ink" d="M60 69L61 11M88 68L89 26" style="stroke-width:4"/>
      <path class="coat" d="M22 44L60 10L56 43L64 55L54 66L42 57L34 68Z M66 52L89 26L110 51L103 57L92 53L83 64Z"/>
      <path class="mark" d="M17 73Q62 84 115 69L109 79L67 90L35 90Z"/>
      <path class="ink" d="M36 48h3m9-2h3M45 56l5 1m40-7h3m-85 44l11-5m85 5l17-4"/>
    `]
  ] },
  { category: '果物族', species: [
    ['apple-squire','リンゴヨロイ', `
      <path class="shade" d="M37 77L32 94H51L57 84M70 84L77 94H94L89 77"/>
      <path class="mark" d="M64 36Q54 17 62 9L70 12L69 31Q77 12 102 15Q96 34 70 36Z"/>
      <path class="coat" d="M24 60Q12 39 34 29Q48 24 64 36Q82 22 98 30Q118 40 104 66L95 82Q81 97 65 86Q48 97 34 84Z"/>
      <path class="shade" d="M27 55Q48 49 65 57Q89 48 103 55L97 69Q67 79 33 69Z"/>
      <path class="eye" d="M42 60h7m31 0h7"/>
      <path class="mark" d="M15 53L31 55L33 73L25 85L12 76L8 61Z"/>
      <path class="ink" d="M20 62l4 3l5-3m-3 5l-2 6"/>
    `],
    ['banana-vaulter','バナナピョン', `
      <path class="ink" d="M39 65L23 77L9 75M69 69L84 80L96 74M42 78L33 93H20m39-15l6 15h15" style="stroke-width:4"/>
      <path class="shade" d="M56 51Q87 59 104 31Q117 32 118 42Q104 71 69 72Z"/>
      <path class="coat" d="M28 24L36 19L45 22Q45 44 67 51Q84 56 101 40L109 45Q92 77 55 72Q26 69 22 46Z"/>
      <path class="mark" d="M32 33Q36 52 51 57Q72 69 94 57Q74 79 48 68Q29 60 29 47Z"/>
      <path class="ink" d="M34 41h2m10 5h2M44 53q3 4 6 3m31-35l9-9m6 16l10-5"/>
    `],
    ['pineapple-tower','パインオウカン', `
      <path class="shade" d="M30 59L16 53L9 66L19 81L35 77M96 60L111 51L121 63L112 80L94 74M41 84L32 95H54L58 89M72 87L76 96H97L88 86"/>
      <path class="mark" d="M51 45L31 23L49 27L48 9L63 23L76 5L76 27L99 15L91 36L78 45Z"/>
      <path class="coat" d="M33 52L43 36L68 31L91 41L100 59L95 81L78 95L48 94L32 81L27 66Z"/>
      <path class="shade" d="M33 54Q64 43 95 54L97 64Q65 72 30 64Z"/>
      <path class="eye" d="M45 57h7m24 0h7"/>
      <path class="ink" d="M39 75l14 11l14-11l14 12l11-10M55 43l8-6l10 6"/>
    `],
    ['grape-chorus','ブドウトリオ', `
      <path class="mark" d="M60 40Q48 25 29 24Q36 11 54 15L65 25Q72 9 91 13Q100 30 75 36Z"/>
      <path class="ink" d="M64 32Q64 16 73 7m-6 10q-14-1-13-9"/>
      <circle class="coat" cx="43" cy="55" r="22"/><circle class="shade" cx="86" cy="53" r="22"/>
      <circle class="coat" cx="66" cy="76" r="23"/>
      <path class="mark" d="M25 49q4-10 15-11q3 6-3 11q-6 4-12 0ZM74 42q8-9 15-6q4 5-1 10q-6 3-14-4Z"/>
      <path class="ink" d="M32 58h2m14 0h2m25-3h2m14 0h2M53 76h3m17 0h3M60 84q6 5 12 0"/>
      <path class="mark" d="M11 53l7 5l-7 7l-5-6ZM115 61l7 4l-6 8l-6-6Z"/>
    `],
    ['melon-claw','スイカバサミ', `
      <path class="ink" d="M37 78L24 83L16 96m33-13l-8 13m50-18l13 5l8 13m-33-13l8 13" style="stroke-width:4"/>
      <path class="shade" d="M37 79L21 70L12 71L7 52L12 35L25 45L22 54L31 54L38 45L45 62ZM90 79L107 70L116 71L121 52L116 35L103 45L106 54L97 54L90 45L83 62Z"/>
      <path class="shade" d="M23 60L65 21L106 60Q100 89 65 92Q29 89 23 60Z"/>
      <path class="coat" d="M27 56L65 21L102 55Q92 78 65 81Q39 78 27 56Z"/>
      <path class="mark" d="M32 62Q65 91 97 60L102 55Q92 78 65 81Q44 79 32 62Z"/>
      <path class="ink" d="M48 55l4 2m24-2l-4 2M61 65q4 4 8 0M61 37l1 3m9 4l2 3m-20 1l2-3"/>
    `],
    ['seed-strawberry','イチゴツブテ', `
      <path class="shade" d="M44 75l-13 18h20l10-9m15-8l11 17h18L88 77"/>
      <path class="coat" d="M21 47Q27 29 49 31Q64 24 78 31Q96 27 108 47Q113 67 88 82L64 97L42 85Q21 72 21 47Z"/>
      <path class="mark" d="M47 40L31 24L50 24L49 11L64 20L77 11L80 24L98 19L88 36L73 41L64 34Z"/>
      <path class="ink" d="M44 51h4m29 0h4M59 63q6 5 12 0m-35-6l2 5m11 12l3 4m11-5l2 5m19-7l3 4m7-20l-1 5"/>
    `],
    ['citrus-wheel','ミカンホイール', `
      <path class="shade" d="M28 56l-13-4l-8 13l15 12l11-8m68-12l13-5l8 14l-15 10m-64 8l-11 10h23m31-10l10 10H76"/>
      <circle class="coat" cx="64" cy="53" r="39"/>
      <circle class="mark" cx="64" cy="53" r="32"/>
      <path class="ink" d="M64 22v16m27-3L76 45m14 20l-15-5m-11 24V68M38 72l15-12M39 35l14 10"/>
      <circle class="coat" cx="64" cy="53" r="13"/>
      <path class="ink" d="M57 51h2m10 0h2m-10 8h6"/>
    `]
  ] },
  { category: '爬虫族', species: [
    ['bastion-turtle','トリデガメ', `
      <path class="shade" d="M31 76l-6 16h20l9-14m23-1l8 15h19l-11-17M18 70L6 78l22 4m68-21l18-9l9 12l-8 12l-20 3"/>
      <path class="coat" d="M19 76Q19 50 40 39L42 22L55 23L55 32H65V22H78V36Q103 45 107 76L92 86H35Z"/>
      <path class="mark" d="m34 69 22-27 23 4 16 23-24 10-24-3Z"/>
      <path class="ink" d="m56 42 4 19 11 18m-34-13 23-5 33 8m22-5h2"/>
    `],
    ['mud-jaw','ドロアギト', `
      <path class="shade" d="M50 78L45 94H59L68 80M84 73l13 13h13l-9-17M80 55Q105 60 118 36Q127 59 104 75L76 84"/>
      <path class="coat" d="M10 60L38 51L46 37L57 44L65 33L73 42L84 39L97 49L96 72L75 82L43 78L13 78Z"/>
      <path class="mark" d="M12 66L40 64L53 69L73 67L91 72L75 82L43 78L13 78Z"/>
      <path class="ink" d="M39 56h4m-30 14h38l10-5m-39 5l3 5m10-5l3 5m10-5l3 5"/>
    `],
    ['prism-chameleon','クルリカメレオン', `
      <path class="coat" d="M77 60Q92 39 111 51Q129 66 115 82Q102 95 89 82Q81 71 93 65Q106 61 109 70Q111 76 102 77Q104 72 99 73Q94 78 103 81Q115 79 115 68Q113 56 100 60L91 73Z"/>
      <path class="shade" d="m42 72-9 17H20m52-13 7 14H66" style="stroke-width:5"/>
      <path class="coat" d="M21 58L23 36L39 18L56 36Q81 34 96 61Q85 82 54 83L31 73L9 71Z"/>
      <path class="mark" d="M59 43l12 3l-5 28l-12 7ZM78 50l9 9l-4 11l-10 4Z"/>
      <circle class="mark" cx="35" cy="50" r="12"/>
      <circle class="shade" cx="32" cy="50" r="4"/>
      <path class="ink" d="M12 66h25"/>
    `],
    ['wall-gecko','ペタユビヤモリ', `
      <path class="shade" d="M47 51L29 48L17 31L9 38L21 58L45 67M78 51L99 41L108 27L118 32L109 51L83 66M47 66L25 68L10 82L16 90L35 78L55 81M80 68L104 67L118 79L111 88L94 79L74 81"/>
      <path class="coat" d="M45 50Q28 35 48 27Q63 16 81 28Q99 38 82 50Q85 72 74 82Q78 90 92 94Q76 103 61 91L54 82Q41 78 45 50Z"/>
      <path class="mark" d="M58 53Q63 47 72 54L68 77L59 75Z"/>
      <path class="ink" d="M48 35h3m25 0h3M59 43q5 3 10 0m-53-8l-6-7m100 2l5-7m1 56l7 1M14 80l-7 3"/>
    `],
    ['hooded-coil','エリマキヘビ', `
      <path class="shade" d="M31 76Q13 77 15 88Q17 98 55 97Q89 97 108 87Q115 78 107 72Q87 82 78 81Z"/>
      <path class="coat" d="M51 80Q40 65 38 49Q27 45 25 30Q28 14 43 19L62 26L81 16Q99 15 101 30Q99 44 88 49Q86 68 73 83Z"/>
      <path class="mark" d="M34 30q11-3 22 7l-8 15q-8-4-14-22Zm57 0q-9-2-20 7l8 15q8-3 12-22Z"/>
      <path class="shade" d="M48 39Q63 25 79 40L75 62L63 71L51 61Z"/>
      <path class="eye" d="m54 48 5 2m13-2-5 2"/>
      <path class="ink" d="M62 61v7m-4 5l4-5l5 4"/>
    `],
    ['crest-iguana','トサカイグアナ', `
      <path class="shade" d="M70 69Q97 76 119 55L123 61Q115 88 76 89L59 80M48 68L34 91H52L60 76M76 71L91 91H105L95 73"/>
      <path class="mark" d="M28 41L32 19L46 30L56 17L65 31L80 20L87 43L96 39L99 57Z"/>
      <path class="coat" d="M15 50L29 34L51 35L65 43Q91 40 101 62L85 79L59 82L38 73L23 70L12 61Z"/>
      <path class="shade" d="M28 65L45 60L62 68L55 80L36 73Z"/>
      <path class="ink" d="M30 47h3m17 0h3M15 61q7 2 13 0m48-5l-6 12m15-10l-6 11"/>
    `],
    ['sand-monitor','スナオオトカゲ', `
      <path class="shade" d="M33 65L22 78L31 93H47L43 82L55 71M73 69L69 88L81 96H96L85 81L87 68"/>
      <path class="coat" d="M10 53L29 38L49 39L59 45Q89 36 106 48Q120 60 122 81L111 86L103 67L85 64L72 76H45L30 66L12 67Z"/>
      <path class="mark" d="M32 45Q54 48 62 54Q81 49 102 53Q110 57 112 65Q93 56 72 63L53 65Z"/>
      <path class="ink" d="M24 52h3m16-3h3M12 61h17M9 67l-5 6m1-2l4 4m69-25l3 11m10-11l2 10M13 87l9 1m85 5h11"/>
    `]
  ] },
  { category: '深海族', species: [
    ['glass-jelly','ガラスクラゲ', `
      <path class="ink" d="M29 62Q17 76 32 90L28 99m17-39q-4 15 7 25l-3 13m15-35q-1 20 8 32m7-35q16 15 10 30l7 8m-2-34q19 12 11 25" style="stroke-width:3.5"/>
      <path class="coat" d="M12 58Q17 22 43 16Q74 8 97 29Q111 41 115 58L104 68L87 62L70 69L51 62L34 69Z"/>
      <path class="mark" d="M25 48Q37 22 64 22Q84 23 99 44Q65 32 25 48Z"/>
      <path class="ink" d="M51 53h3m20 0h3m-16 7q3 3 6 0"/>
      <circle class="mark" cx="108" cy="16" r="4"/>
      <circle class="mark" cx="16" cy="34" r="3"/>
    `],
    ['ink-octopus','スミツボダコ', `
      <path class="shade" d="M42 65Q24 52 19 67Q14 78 8 68Q2 87 22 88Q35 86 43 74M88 62Q103 51 113 61Q121 67 123 76Q111 85 103 74L91 78M51 73Q33 81 40 96L54 91L63 81M77 75Q99 82 90 97L77 92L66 81"/>
      <path class="coat" d="M33 57Q28 30 49 18Q67 9 88 24Q101 34 96 58Q106 70 84 80Q63 91 39 79Q24 72 33 57Z"/>
      <path class="mark" d="M48 28Q57 17 75 22Q80 28 65 31L50 36Z"/>
      <ellipse class="shade" cx="64" cy="68" rx="10" ry="7"/>
      <path class="ink" d="M41 55l7 2m34-2l-7 2"/>
    `],
    ['abyss-star','ソコヒトデ', `
      <path class="coat" d="M65 9L77 37L113 28L103 47L84 59L119 81L104 88L76 79L64 101L50 82L17 90L7 80L43 58L17 40L11 25L48 37Z"/>
      <path class="mark" d="M64 28L71 44L88 41L78 56L94 71L73 67L64 82L54 68L35 74L49 57L40 42L57 45Z"/>
      <path class="ink" d="M53 55h3m17 0h3m-16 8q5 5 10 0"/>
      <circle class="shade" cx="64" cy="22" r="3"/>
      <circle class="shade" cx="20" cy="79" r="3"/>
      <circle class="shade" cx="106" cy="79" r="3"/>
    `],
    ['crown-urchin','トゲウニオウ', `
      <path class="shade" d="M34 46L17 28L38 34L38 14L50 30L63 8L71 30L89 15L88 35L113 27L100 48L124 53L103 64L118 83L96 79L92 97L75 85L64 100L51 86L28 97L29 77L8 84L21 64L4 51Z"/>
      <path class="coat" d="M28 57Q35 35 64 34Q91 34 100 59Q102 83 65 89Q32 84 28 57Z"/>
      <path class="mark" d="M43 54L52 39L64 47L76 39L87 54L76 60H54Z"/>
      <path class="ink" d="M44 65l6 1m33-1l-6 1m-19 10l5-3l5 3"/>
    `],
    ['torch-anemone','フカネモネ', `
      <path class="coat" d="M44 67L38 49Q15 48 11 25Q20 23 31 40L44 43Q34 20 47 11Q56 10 56 24L61 40Q67 34 64 22Q65 11 74 12Q84 11 82 30L75 46Q95 45 103 26Q110 21 117 28Q112 53 87 60L83 72Z"/>
      <path class="shade" d="M32 58Q61 47 92 58L98 84L87 94H39L25 84Z"/>
      <ellipse class="mark" cx="62" cy="61" rx="29" ry="9"/>
      <path class="ink" d="M43 76h3m32 0h3M58 81q4 4 8 0M57 61h10"/>
    `],
    ['spider-crab','オオタカアシ', `
      <path class="ink" d="M39 66L24 49L14 56L5 85m37-12L24 71L16 95m73-28l14-17l13 5l9 29M87 72l17 2l9 22" style="stroke-width:4"/>
      <path class="shade" d="M39 61L24 47L13 45L8 31L21 19L34 24L36 34L25 32L24 39L39 45M88 62L102 46L114 43L123 28L109 18L97 22L93 33L104 30L106 38L91 45"/>
      <path class="coat" d="M41 54L53 42H76L90 53L91 75L76 85H49L36 74Z"/>
      <path class="mark" d="M42 57L51 48L64 53L77 48L86 57L70 66H56Z"/>
      <path class="ink" d="M48 62h4m22 0h4M57 74h12"/>
    `],
    ['sea-angel','ヒレクリオネ', `
      <path class="mark" d="M53 48Q35 22 12 31Q21 48 42 61L22 67Q35 84 57 67M75 48Q94 22 117 31Q108 48 87 61L107 67Q94 84 72 67"/>
      <path class="coat" d="M49 43L47 21L53 13L62 30L70 13L78 18L77 40Q85 60 73 75L64 97L54 77Q43 65 49 43Z"/>
      <path class="shade" d="M55 55Q64 46 74 54L72 64L65 78L58 68Z"/>
      <path class="ink" d="M53 42h3m16 0h3M59 49q4 3 8 0"/>
      <circle class="mark" cx="94" cy="17" r="3"/>
      <circle class="mark" cx="36" cy="23" r="4"/>
    `]
  ] },
  { category: '菌類族', species: [
    ['parasol-mycel','ミツガサダケ', `
      <path class="shade" d="M31 58L44 57L47 88H26ZM62 46L78 44L85 91H53ZM93 64L103 65L107 94H89Z"/>
      <path class="coat" d="M13 54Q20 31 37 33Q51 34 55 54L43 61H23Z M38 40Q47 12 68 13Q94 14 101 42L84 49H54Z M78 63Q86 46 99 48Q118 50 122 64L111 71H90Z"/>
      <path class="mark" d="M50 31L65 20L81 28L69 32ZM24 48l9-8l8 7m51 12l8-5l8 6"/>
      <path class="ink" d="M32 72h2m31-12h2m4 0h2m23 17h2"/>
    `],
    ['cordy-hopper','ツノホウシ', `
      <path class="ink" d="M43 66L19 70L13 86m44-15L41 87L30 91m47-19l15 17h11m-13-25l24 5l5 9" style="stroke-width:4"/>
      <path class="shade" d="M29 62Q40 44 61 49Q81 42 103 53L106 69L85 80L61 78L41 81Z"/>
      <path class="coat" d="M31 55Q25 32 39 16Q46 9 54 15Q59 21 51 29Q45 36 48 51M58 52Q53 30 69 22Q83 16 85 26Q85 33 77 37L73 52M82 52Q89 35 102 33Q112 33 114 42Q110 49 101 51L94 57"/>
      <path class="mark" d="M41 57Q54 48 69 58L64 70H43Z"/>
      <path class="ink" d="M44 60h2m11-1h2m21 1l9 1"/>
    `],
    ['shelf-bracket','タナダンキン', `
      <path class="shade" d="M46 18L78 11L91 89L62 96L32 83Z"/>
      <path class="coat" d="M41 33Q77 20 108 31L117 41Q100 56 56 53L32 45Z M32 56Q47 47 81 48L108 59Q104 74 69 79L31 73L12 65Z M25 78Q52 70 78 78L94 91L79 100H41L14 91Z"/>
      <path class="mark" d="M39 39Q72 29 105 35M22 65Q57 53 98 60M23 87Q53 77 82 89" fill="none"/>
      <path class="ink" d="M44 65h3m22-1h3m-19 6q5 3 10 0"/>
    `],
    ['lantern-stinkhorn','アミカサトーチ', `
      <path class="shade" d="M26 88Q33 79 44 82L50 56H75L78 81Q97 81 107 91L91 98H41Z"/>
      <path class="coat" d="M39 48Q42 28 57 24L62 8Q72 9 77 26Q90 35 91 50L78 64L54 63Z"/>
      <path class="mark" d="M44 49L35 60L37 80L52 92L78 91L93 79L94 61L85 49L75 63H55Z"/>
      <path class="ink" d="m42 63 43 17m-2-17L44 80m12-13 17 20m4-20L59 87M56 43h3m13 0h3"/>
      <circle class="mark" cx="104" cy="33" r="5"/>
      <circle class="mark" cx="22" cy="45" r="4"/>
    `],
    ['trail-slime-mold','キンシミチ', `
      <path class="ink" d="M15 55L29 66L38 57L50 68M34 28L43 44L56 45L63 60m56-3l-16 4l-11 18m24-49l-11 15l-15 2m28 46l-15-7" style="stroke-width:4"/>
      <path class="coat" d="M25 78Q27 64 48 69Q42 57 52 52Q65 46 76 58Q92 49 100 62Q109 71 94 84Q91 94 63 96Q32 96 25 78Z"/>
      <path class="mark" d="M35 80Q52 72 61 81Q73 74 88 80Q83 90 64 90Z"/>
      <path class="ink" d="M53 67h2m16 0h2m-13 10q3 3 6 0"/>
      <circle class="mark" cx="13" cy="53" r="5"/>
      <circle class="shade" cx="34" cy="25" r="5"/>
      <circle class="mark" cx="117" cy="27" r="5"/>
      <circle class="shade" cx="117" cy="94" r="4"/>
    `],
    ['scarlet-cap','ベニカサダケ', `
      <path class="shade" d="M42 87L43 55L77 55L91 89L83 96H52L34 95Z"/>
      <path class="coat" d="M13 52Q19 33 34 27Q44 9 65 11Q91 10 99 29Q113 34 119 52L106 61L75 66L39 65Z"/>
      <circle class="mark" cx="43" cy="34" r="7"/>
      <circle class="mark" cx="70" cy="23" r="6"/>
      <circle class="mark" cx="89" cy="44" r="7"/>
      <path class="mark" d="M42 62L67 69L83 62L78 79L65 84L51 77Z"/>
      <path class="ink" d="M50 71h3m19 0h3M59 78q4 3 9 0"/>
    `],
    ['enoki-cluster','エノキノムレ', `
      <path class="shade" d="M24 82L35 41L44 43L53 78L54 34L64 33L70 68L75 27L86 28L89 69L104 45L114 50L111 89L89 97H47Z"/>
      <path class="coat" d="M15 43Q20 30 37 33Q54 31 56 43L45 51H28Z M47 32Q52 19 62 22Q75 19 80 31L68 39H57Z M66 23Q70 7 81 8Q97 8 100 22L91 31H76Z M93 45Q98 33 111 36Q122 39 124 48L111 54L99 51Z"/>
      <path class="mark" d="M36 75Q66 75 92 69L99 88L84 98H47L31 90Z"/>
      <path class="ink" d="M51 84h3m21 0h3M60 89q4 4 10-1"/>
    `]
  ] },
  { category: '楽器族', species: [
    ['thunder-drum','ドンドコダイコ', `
      <path class="shade" d="M33 78L24 96H41L52 82M79 81L90 95H106L99 78M26 71L10 62L9 49L21 45L36 57M99 65L119 52L117 39L107 42L92 53"/>
      <path class="ink" d="M14 50L27 25M112 43L100 19" style="stroke-width:5"/>
      <circle class="coat" cx="28" cy="25" r="6"/>
      <circle class="coat" cx="99" cy="19" r="6"/>
      <path class="coat" d="M24 44Q64 32 104 45L97 81L77 93H46L29 80Z"/>
      <ellipse class="mark" cx="64" cy="46" rx="40" ry="13"/>
      <path class="ink" d="M30 60l14 20l11-20l12 23l13-23l13 16M53 46h3m16 0h3"/>
    `],
    ['reed-whistler','ピュウブエ', `
      <path class="shade" d="M48 75l-13 17h20l10-9m15-11l9 19h16l-11-22"/>
      <path class="coat" d="M16 65L20 54L92 22L104 28L113 21L122 35L111 47L102 44L33 80L19 74Z"/>
      <path class="mark" d="M95 24L104 28L113 21L122 35L111 47L102 44L94 35Z"/>
      <circle class="shade" cx="47" cy="60" r="4"/>
      <circle class="shade" cx="66" cy="51" r="4"/>
      <circle class="shade" cx="85" cy="41" r="4"/>
      <path class="ink" d="M25 62h4m7-5h3M77 18V9l11 1m-18 8q-8-7-12 1"/>
    `],
    ['bow-cello','ユミビオラ', `
      <path class="ink" d="M52 87l-8 9m30-12l7 11m-45-40l-11 9m47-11l18 6l8-9" style="stroke-width:4"/>
      <path class="shade" d="M53 50L56 15L61 8L71 14L70 50Z"/>
      <path class="coat" d="M35 49Q41 36 61 40Q74 37 83 46Q87 55 77 62Q96 82 79 94Q63 104 42 96Q23 86 38 66Q27 58 35 49Z"/>
      <path class="mark" d="M46 80L58 70L69 71L76 82L62 88Z"/>
      <path class="ink" d="M54 54h2m10 0h2M61 16v51m7-50v50M25 44L107 75" style="stroke-width:2.7"/>
    `],
    ['bellows-squeeze','ジャバラオンプ', `
      <path class="shade" d="M28 78L20 92H38L49 80m23-1l11 13h19l-6-16"/>
      <path class="mark" d="M39 41L81 32L89 72L48 82Z"/>
      <path class="ink" d="m46 42 9 33m2-37 9 35m1-37 10 34"/>
      <path class="coat" d="M14 39L33 31L48 40L52 71L37 85L15 77Z M77 25L93 19L110 27L117 62L102 75L86 69Z"/>
      <path class="mark" d="M22 47l12-5l9 25l-11 6Z M87 33l14-5l8 27l-13 7Z"/>
      <path class="ink" d="M28 54h2m9 14h2m54-28h2m7 6h2m-5 7h2"/>
    `],
    ['clash-cymbal','シャリンバル', `
      <path class="ink" d="M47 70L40 88L26 94m48-23l7 16l16 7M57 51L31 54M68 53L96 57" style="stroke-width:4"/>
      <path class="coat" d="M47 40L63 32L79 43L78 72L64 79L48 72Z"/>
      <path class="mark" d="M19 28Q36 39 38 64Q37 78 27 81Q15 73 11 53Q9 36 19 28Z M107 25Q90 38 90 60Q92 76 102 80Q115 72 119 52Q121 34 107 25Z"/>
      <ellipse class="shade" cx="27" cy="56" rx="6" ry="11" transform="rotate(-12 27 56)"/>
      <ellipse class="shade" cx="101" cy="54" rx="6" ry="11" transform="rotate(12 101 54)"/>
      <path class="ink" d="M57 50h2m9 0h2M60 62q4 4 8 0M54 24l-7-9m25 9l7-9"/>
    `],
    ['grand-piano','グランドピアノン', `
      <path class="shade" d="M28 70L24 94H38L48 76M88 63L96 90H109L102 61"/>
      <path class="coat" d="M15 39L40 30Q80 22 102 31Q121 42 109 55Q100 66 79 65L64 79H26L12 67Z"/>
      <path class="mark" d="M34 35L42 16Q85 3 112 19L96 32Q66 27 34 35Z"/>
      <path class="mark" d="M17 62L64 62L72 55L65 73L25 74Z"/>
      <path class="ink" d="M25 63l3 10m8-10l2 10m8-10l2 10m8-10l2 10M38 49h4m15 0h4M44 55q5 3 10 0"/>
    `],
    ['brass-trumpet','ラッパオン', `
      <path class="shade" d="M42 73L32 96H49L61 81m16-7l13 22h16L98 76"/>
      <path class="coat" d="M8 43L24 39Q35 36 41 44L81 41L104 22L115 25L118 73L108 76L83 59L72 74Q62 87 46 80Q31 75 32 59L13 54Z"/>
      <path class="mark" d="M104 22L115 25L118 73L108 76L99 61L99 40Z"/>
      <path class="mark" d="M42 65L48 57L66 57L71 63L62 72H48Z"/>
      <path class="ink" d="M49 42v-9m10 9V30m10 12v-8m-22-2h5m5-3h5m5 4h5m-23 15h3m13 0h3"/>
    `]
  ] },
  { category: 'おもちゃ族', species: [
    ['spring-jack','ハコジャック', `
      <path class="shade" d="M24 64l23-12l58 9l-17 13Z M88 74l17-13v24l-17 12Z"/>
      <path class="coat" d="M23 64L88 74V97L23 88Z"/>
      <path class="ink" d="M59 59q18-5-3-12q-17-7 0-14l10-7" style="stroke-width:5"/>
      <path class="mark" d="M37 22L48 6L63 12L77 5L92 22L86 40L67 48L48 42Z"/>
      <path class="ink" d="M51 26h3m20 0h3M60 35q5 6 11 0"/>
      <path class="mark" d="m54 74 3 5 6 1-4 4v6l-5-3-6 2 2-6-4-4 6-1Z"/>
    `],
    ['block-train','カタカタレール', `
      <path class="ink" d="M77 74h34M9 96h109" style="stroke-width:4"/>
      <circle class="shade" cx="32" cy="85" r="11"/>
      <circle class="shade" cx="63" cy="85" r="11"/>
      <circle class="shade" cx="105" cy="84" r="9"/>
      <path class="coat" d="M11 56H24V42H43V60H61V32H85V80H11Z"/>
      <path class="mark" d="M53 31L65 22H85L94 32Z M91 63L104 61L119 68L116 81H91Z"/>
      <rect class="mark" x="65" y="41" width="15" height="18" rx="3"/>
      <path class="ink" d="M26 67h3m13 0h3M31 74q4 2 8 0M27 32q-6-10 4-12m10 10q9-10 1-16"/>
    `],
    ['paper-kite','ヒラリダコ', `
      <path class="ink" d="M67 58Q59 78 74 84Q89 92 75 100L58 103" style="stroke-width:3"/>
      <path class="mark" d="m76 86 12-3l-3 11Zm-11 13l8 0l-2 7Z"/>
      <path class="coat" d="M64 9L115 42L64 78L13 42Z"/>
      <path class="mark" d="M64 9L64 42H13Z M64 42H115L64 78Z"/>
      <path class="ink" d="M37 72l-13 7m66-7l13 7M18 25l12-7m72 4l9 5M64 22v10m-15 9h4m24 0h4m-24 9q7 6 13 0"/>
    `],
    ['windup-robot','ネジマキロボ', `
      <path class="ink" d="M91 57l20-11M25 56L10 49M46 83L40 96H54m23-13l8 13h13" style="stroke-width:6"/>
      <path class="mark" d="M43 30L39 18L52 12L65 20L78 12L89 18L84 32L65 39Z"/>
      <rect class="coat" x="25" y="34" width="78" height="51" rx="10"/>
      <rect class="shade" x="34" y="46" width="60" height="16" rx="4"/>
      <path class="eye" d="M44 53h5m29 0h5"/>
      <path class="ink" d="M51 73h27m-21-4v8m8-8v8m8-8v8"/>
    `],
    ['rubber-duck','ピヨプカ', `
      <path class="mark" d="M41 72L24 57L18 68L26 82L44 85"/>
      <path class="coat" d="M26 79Q29 64 47 60Q42 54 44 41Q46 20 67 18Q90 16 99 35Q103 53 84 64Q112 70 110 83Q109 95 76 96Q44 100 26 79Z"/>
      <path class="shade" d="M45 78Q59 69 79 75L92 86Q69 94 48 86Z"/>
      <path class="mark" d="M93 41L112 36Q122 39 121 47L104 54L92 51Z"/>
      <path class="ink" d="M77 36h3M105 45h12M10 94h15m87 0h11"/>
      <circle class="mark" cx="24" cy="28" r="5"/>
      <circle class="mark" cx="112" cy="21" r="4"/>
    `],
    ['patch-teddy','ヌイグルーベア', `
      <circle class="shade" cx="36" cy="25" r="13"/>
      <circle class="shade" cx="86" cy="24" r="13"/>
      <path class="shade" d="M36 59Q20 57 13 75Q17 86 29 81L42 77M86 59Q103 55 114 71Q117 84 103 83L88 77M39 75L27 89L40 97L55 91M76 77L91 97L107 89L95 77"/>
      <path class="coat" d="M28 45Q27 26 52 24Q78 21 94 36Q100 53 83 62Q100 85 74 93Q53 100 35 84Q28 71 43 61Q29 58 28 45Z"/>
      <path class="mark" d="M45 48Q62 38 77 47L77 55L61 63L46 55ZM52 69L76 67L78 86H53Z"/>
      <path class="ink" d="M43 40h3m28 0h3M58 49h6M61 52v4m-3 23l10-6m-12 2l7 6"/>
    `],
    ['whirl-top','グルグルゴマ', `
      <path class="mark" d="M53 35L58 14L69 12L77 33M46 75L61 98L81 78"/>
      <path class="coat" d="M13 51L34 38L81 33L109 41L120 57L106 72L82 83L46 82L29 73Z"/>
      <path class="mark" d="M14 52L44 53L87 44L109 42L119 56L96 64L52 72L28 67Z"/>
      <path class="shade" d="M47 62L79 56L89 62L76 72L49 73Z"/>
      <path class="eye" d="M55 66h4m15-3h4"/>
      <path class="ink" d="M7 32h22m-3-9h16m56 57h23m-27 9h16"/>
    `]
  ] }
];

const speciesByGroup = monsterGroups.map(({category,species}) =>
  species.map(([id,name,art]) => ({id,name,category,art}))
);
// Keep the original 85 entries in their previous order for existing summon releases.
const monsterSpecies = [
  ...speciesByGroup.flatMap(species=>species.slice(0,5)),
  ...speciesByGroup.flatMap(species=>species.slice(5))
];

// Check newer groups first so other JANs retain their previous species.
const speciesReleases = [
  ['major-species-v1:',85,119],
  ['additional-species-v1:',60,85],
  ['fruit-species-v1:',55,60],
  ['bird-ghost-species-v1:',45,55],
  ['fish-species-v1:',40,45],
  ['expanded-species-v1:',30,40]
];
function speciesFor(monster) {
  for (const [seed,start,end] of speciesReleases) {
    const roll = mulberry32(hashSeed(seed + monster.jan));
    const count = end - start;
    if (roll() < count / end) return monsterSpecies[start + Math.floor(roll() * count)];
  }
  return monsterSpecies[hashSeed('species-v1:' + monster.jan) % 30];
}

// Keep palette order stable so an existing JAN keeps its color and epithet.
const attributePalettes = {
  火: [
    ['緋色','緋炎',8,78,55], ['橙','焔橙',28,90,57],
    ['黄金','金火',47,87,57], ['紅紫','紅蓮',339,72,51]
  ],
  水: [
    ['青','蒼波',219,76,52], ['水色','澄波',203,77,72],
    ['シアン','碧潮',182,82,53], ['藍','深潮',238,53,47]
  ],
  草: [
    ['若草色','若芽',86,61,63], ['緑','翠葉',139,52,49],
    ['オリーブ','木陰',66,45,47], ['苔色','苔衣',105,35,42]
  ],
  光: [
    ['金色','金閃',46,90,62], ['真珠色','白耀',45,45,88],
    ['淡桃色','暁光',348,73,77], ['淡紫色','紫光',265,67,78]
  ],
  闇: [
    ['紫紺','紫影',275,55,41], ['黒灰色','黒霧',225,13,34],
    ['深い赤紫','宵紅',317,53,42], ['濃い青緑','幽翠',171,50,37]
  ],
  無: [
    ['銀灰色','銀砂',216,13,61], ['亜麻色','亜麻',36,30,69],
    ['象牙色','象牙',48,23,83], ['鉄灰色','鉄灰',194,11,44]
  ]
};
function paletteFor(monster) {
  const palettes = attributePalettes[monster.type];
  const roll = mulberry32(hashSeed('palette-v2:' + monster.jan));
  const index = Math.floor(roll() * palettes.length);
  const [label, epithet, hue, saturation, lightness] = palettes[index];
  return {label, epithet, hue, saturation, lightness};
}
function monsterArt(monster) {
  const {id,art} = speciesFor(monster);
  const {hue,saturation,lightness} = paletteFor(monster);
  const accent = (hue + 35) % 360;
  const rank = ['normal','rare','super','ultra','legend'].indexOf(monster.rarity);
  return `<svg viewBox="0 0 128 110" class="monster-art" data-species="${id}" aria-hidden="true"
    style="--coat:hsl(${hue}, ${saturation}%, ${lightness}%);--shade:hsl(${hue}, ${saturation}%, ${lightness - 15}%);--mark:hsl(${accent}, ${saturation}%, ${Math.min(lightness + 20, 95)}%)">
    <ellipse cx="64" cy="99" rx="43" ry="5" fill="#273554" opacity=".14"/>
    <g stroke="#29334c" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${art}</g>
    <g fill="#ffe8a2" stroke="#9a641e" stroke-width="1.2" stroke-linejoin="round">
      ${rank >= 1 ? '<path d="m113 7 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>' : ''}
      ${rank >= 2 ? '<path d="m14 8 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>' : ''}
      ${rank >= 3 ? '<path d="m119 86 2 4 4 2-4 2-2 4-2-4-4-2 4-2Z"/>' : ''}
      ${rank === 4 ? '<ellipse cx="64" cy="6" rx="16" ry="4" fill="none" stroke="#c4862b" stroke-width="2.5"/>' : ''}
    </g>
  </svg>`;
}

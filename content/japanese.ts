/** Every Japanese string on the site. Source of record: catalog/_shared/JAPANESE.md. */
export const ja = {
  titles: {
    koi: '鯉',
    work: '仕事',
    about: '自己紹介',
    audits: '診断',
    auditsFull: 'サイト診断',
    healthcare: '医療',
    contact: 'お問い合わせ',
    record: '経歴',
    checks: '点検項目',
    study: '業務調査',
    workflows: '自動化',
    websites: 'サイト制作',
    galaxy: '銀河',
    milkyWay: '天の川',
    lost: '迷子',
    notFound: 'ページが見つかりません',
    home: 'ホーム',
  },
  person: {
    name: 'ジョーダン・ダビラ',
    title: 'エージェンティック・エンジニア',
    place: 'ニュージャージー州エリザベス',
  },
  lines: {
    standfirst: '見つけてもらえて信頼されるウェブサイトと、日々の定型業務を引き受けるAIエージェントを作ります。',
    selectedWork: '制作実績',
    moreWork: '仕事をもっと見る',
    moreAbout: '自己紹介をもっと見る',
    sixChecks: '六つの点検項目',
    feed: '鯉に餌をやる',
    scroll: 'スクロール',
    book: '十五分、話しましょう。',
    resume: '職務経歴書',
    present: '現在',
    colophon: '白い紙、墨、赤い点。',
  },
  checks: {
    E1: '酒類コンプライアンス',
    E2: '患者と顧客のプライバシー',
    E3: 'アクセシビリティ',
    E4: 'AI検索',
    E5: 'セキュリティ',
    E6: 'パフォーマンスとSEO',
  },
  poster: {
    programme: '演目',
    role: '担当',
    period: '期間',
    stack: '使用技術',
    published: '公開サイト',
    firstProof: '初校',
    finalProof: '校了',
    passed: '合格',
    done: '済',
    inspected: '検査済',
    booking: 'ご予約',
    ticket: '入場券',
  },
  long: {
    bio1: 'ジョーダン・ダビラです。ニュージャージー州エリザベスを拠点とするエージェンティック・エンジニアです。検索やAIの回答、アクセシビリティ、プライバシー、法的な細部まで考えたウェブサイトと、たまっていくフォローアップや書類、メッセージを片付けるAIエージェントを作ります。',
    bio2: '私が大切にしているのは、サイトが満たすべき要件です。市場によって異なる法規制への対応、アクセシビリティ、同意とプライバシー、セキュリティスキャン。そして今では、AIアシスタントがそのブランドを薦めるかどうかも重視しています。さらに、誰もが目にするモーションも。その動きであることが必然だと感じられるモーションです。',
    highlights: [
      '二〇二一年からディアジオのブランドサイトのリードエンジニアを務め、Guinness.comとSmirnoff.comのサイト再構築も担当。これらのブランドサイトすべてで、プルリクエストのレビューを担当しています。',
      'サカパのサイトを、ディアジオのTechnical Assessmentに通しました。Thoriumのサイトとして初めてのことです。',
      'Galaxy Digitalの新しいサイトの大半を構築。Asset Management、Ventures、Gravity、Digital Assets Academy。',
      'Thoriumのデリバリー用ツールを構築し、開発者向けの標準の整備に着手しました。現在は開発者候補の採用面接も担当しています。',
    ],
  },
} as const

const DIGITS = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'] as const

/** A whole number from 1 to 99 as kanji numerals: 16 is 十六, 24 is 二十四. */
export function kanjiNumber(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 99) return String(n)
  const tens = Math.floor(n / 10)
  const ones = n % 10
  return `${tens > 1 ? DIGITS[tens] : ''}${tens > 0 ? '十' : ''}${ones > 0 ? DIGITS[ones] : ''}`
}

/** A year as kanji digits with the year mark: 2021 is 二〇二一年. */
export function kanjiYear(year: number): string {
  return `${[...String(year)].map((d) => DIGITS[Number(d)]).join('')}年`
}

/** A project's number as a poster production: 16 is 第十六回公演. */
export function production(n: number): string {
  return `第${kanjiNumber(n)}回公演`
}

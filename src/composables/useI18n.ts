import { createI18n } from 'vue-i18n'

export interface UITranslations {
  // Header
  recipeCollection: string
  recipes: string
  all: string
  language: string
  cuisine: string
  theme: string
  
  home: string
  navVote: string
  navSubmit: string
  skipToContent: string
  light: string
  dark: string
  system: string
  minutes: string
  filters: string
  clearFilters: string
  ingredientsFilter: string
  ingredientsFilterPlaceholder: string
  removeFilter: string
  difficulty: string
  difficultyEasy: string
  difficultyMedium: string
  difficultyHard: string
  dietFilter: string
  dietVegetarian: string
  dietVegan: string
  dietGlutenFree: string
  dietDairyFree: string
  dietNutFree: string
  dietEggFree: string
  notVegan: string
  totalTime: string
  preparationTime: string
  cookingTime: string
  rangeFrom: string
  rangeTo: string
  rangeAny: string
  hoursShort: string
  servings: string
  servingsOriginal: string
  servingsSplit: string
  servingsFewer: string
  servingsMore: string
  unitsLabel: string
  unitOriginal: string
  unitMetric: string
  unitUs: string
  resetAmounts: string
  noFilterMatch: string
  timeFilter: string
  amountEstimated: string
  close: string
  zoomImage: string
  retry: string
  notFoundTitle: string
  notFoundDescription: string
  offlineTitle: string
  offlineDescription: string
  statusOnline: string
  statusOffline: string
  retryConnection: string
  connected: string
  offlineBanner: string
  updateAvailable: string
  update: string
  recipeNotFound: string
  
  // Filters
  english: string
  german: string
  japanese: string
  thai: string
  
  // Recipe display
  viewRecipe: string
  loading: string
  loadingMore: string
  allRecipesLoaded: string
  error: string
  noRecipes: string
  noRecipesAvailable: string
  searchLabel: string
  searchPlaceholder: string
  noSearchResults: string
  more: string
  
  // Language detection
  languageAutoSet: string
  languageAutoSetDescription: string
  
  // Pagination
  previousPage: string
  nextPage: string
  page: string
  of: string
  
  // Recipe detail
  ingredients: string
  instructions: string
  steps: string
  backToHome: string
  step: string
  
  // Legal, source, submit and admin
  sourceHeading: string
  sourceNote: string
  sourceLink: string
  submitTitle: string
  submitIntro: string
  submitPrivacyNote: string
  submitPrivacyLink: string
  submitPreviewTitle: string
  submitPreviewDescription: string
  submitLinkLabel: string
  submitLinkPlaceholder: string
  submitLinkHint: string
  submitSend: string
  submitWaiting: string
  submitReading: string
  submitTranslating: string
  submitProgress: string
  submitThanksTitle: string
  submitThanksDescription: string
  submitAnother: string
  submitFailedTitle: string
  submitFailedFallback: string
  submitSavedAsSuggestion: string
  submitTryAnother: string
  adminTitle: string
  adminLoading: string
  adminOffTitle: string
  adminOffDescription: string
  adminTokenLabel: string
  adminSignIn: string
  adminSignOut: string
  adminEmptyTitle: string
  adminNotTranslated: string
  adminSource: string
  adminSuggestionsTitle: string
  adminSuggestionsHint: string
  adminDismiss: string
  adminApprove: string
  adminReject: string
  adminApproved: string
  adminRejected: string
  adminModelTitle: string
  adminModelDescription: string
  adminModelLabel: string
  adminModelSave: string
  adminModelSaved: string
  adminModelNoKey: string
  
  // Daily voting system
  dailyVote: {
    title: string
  }
}

const messages = {
  en: {
    // Header
    recipeCollection: 'Recipe Collection',
    recipes: 'Recipes',
    all: 'All',
    language: 'Language',
    cuisine: 'Cuisine',
    theme: 'Theme',
    
    home: 'Home',
    navVote: 'Vote',
    navSubmit: 'Submit a recipe',
    skipToContent: 'Skip to content',
    light: 'Light',
    dark: 'Dark',
    system: 'System',
    minutes: 'min',
    filters: 'Filters',
    clearFilters: 'Clear filters',
    ingredientsFilter: 'Ingredients',
    ingredientsFilterPlaceholder: 'Search ingredients',
    removeFilter: 'Remove',
    difficulty: 'Difficulty',
    difficultyEasy: 'Easy',
    difficultyMedium: 'Medium',
    difficultyHard: 'Hard',
    dietFilter: 'Diet and intolerances',
    dietVegetarian: 'Vegetarian',
    dietVegan: 'Vegan',
    dietGlutenFree: 'Gluten free',
    dietDairyFree: 'Dairy free',
    dietNutFree: 'Nut free',
    dietEggFree: 'Egg free',
    notVegan: 'Not vegan',
    totalTime: 'Total time',
    preparationTime: 'Preparation time',
    cookingTime: 'Cooking time',
    rangeFrom: 'From',
    rangeTo: 'To',
    rangeAny: 'Any',
    hoursShort: 'h',
    servings: 'Servings',
    servingsOriginal: 'Original',
    servingsSplit: 'Scale to servings',
    servingsFewer: 'Fewer servings',
    servingsMore: 'More servings',
    unitsLabel: 'Units',
    unitOriginal: 'Original',
    unitMetric: 'Metric',
    unitUs: 'US',
    resetAmounts: 'Back to original amounts',
    noFilterMatch: 'No recipe matches these filters',
    timeFilter: 'Time',
    amountEstimated: 'estimated',
    close: 'Close',
    zoomImage: 'Enlarge picture',
    retry: 'Try again',
    notFoundTitle: 'Page not found',
    notFoundDescription: 'This page does not exist or has moved.',
    offlineTitle: 'You\'re Offline',
    offlineDescription: 'You can still browse recipes you opened before. New recipes arrive when you are back online.',
    statusOnline: 'Online',
    statusOffline: 'Offline',
    retryConnection: 'Retry connection',
    connected: 'Connected',
    offlineBanner: 'You\'re offline, showing saved content',
    updateAvailable: 'A new version is available',
    update: 'Update',
    recipeNotFound: 'Recipe not found',
    
    // Filters
    english: 'English',
    german: 'German',
    japanese: 'Japanese',
    thai: 'Thai',
    
    // Recipe display
    viewRecipe: 'View Recipe',
    loading: 'Loading recipes...',
    loadingMore: 'Loading more recipes',
    allRecipesLoaded: 'All recipes loaded',
    error: 'Error loading recipes',
    noRecipes: 'No recipes available',
    noRecipesAvailable: 'No recipes available in {language}',
    searchLabel: 'Search recipes',
    searchPlaceholder: 'Title or ingredient',
    noSearchResults: 'No recipes match your search',
    more: 'more',
    
    // Language detection
    languageAutoSet: 'Language automatically set to {language}',
    languageAutoSetDescription: 'Click to dismiss',
    
    // Pagination
    previousPage: 'Previous',
    nextPage: 'Next',
    page: 'Page',
    of: 'of',
    
    // Recipe detail
    ingredients: 'Ingredients',
    instructions: 'Instructions',
    steps: 'Steps',
    backToHome: 'Back to Home',
    step: 'Step',
    
    // Legal, source, submit and admin
    sourceHeading: 'Source',
    sourceNote: 'This recipe was first published on {site}. Its text and pictures come from there and belong to their authors.',
    sourceLink: 'Read the original recipe on {site}',
    submitTitle: 'Submit a recipe',
    submitIntro: 'Paste the link to a recipe page. It is read, translated into English, German, Japanese, Thai and Italian, and published once it has been approved.',
    submitPrivacyNote: 'To read and translate it, the text of the page is sent to a language model service (OpenRouter and the model providers behind it). Details are in the',
    submitPrivacyLink: 'privacy policy',
    submitPreviewTitle: 'Submitting is not available in this preview',
    submitPreviewDescription: 'This copy of the site has no server behind it. Open the full site to submit a recipe link.',
    submitLinkLabel: 'Recipe link',
    submitLinkPlaceholder: 'https://example.com/my-favourite-recipe',
    submitLinkHint: 'A public http or https page.',
    submitSend: 'Import recipe',
    submitWaiting: 'Waiting for its turn',
    submitReading: 'Reading the page',
    submitTranslating: 'Translating into English, German, Japanese, Thai and Italian',
    submitProgress: 'Import progress',
    submitThanksTitle: 'Thank you, your recipe is waiting for approval',
    submitThanksDescription: 'It will appear on the site as soon as it has been looked at.',
    submitAnother: 'Submit another link',
    submitFailedTitle: 'This link could not be imported',
    submitFailedFallback: 'The import did not finish.',
    submitSavedAsSuggestion: 'The link is saved as a suggestion, to be looked at later.',
    submitTryAnother: 'Try another link',
    adminTitle: 'Approve recipes',
    adminLoading: 'Loading',
    adminOffTitle: 'Admin is switched off',
    adminOffDescription: 'Set RECIPES_ADMIN_TOKEN on the server to turn it on.',
    adminTokenLabel: 'Admin token',
    adminSignIn: 'Sign in',
    adminSignOut: 'Sign out',
    adminEmptyTitle: 'Nothing is waiting for approval',
    adminNotTranslated: 'Not translated',
    adminSource: 'Source',
    adminSuggestionsTitle: 'Suggested links',
    adminSuggestionsHint: 'These could not be imported. To add one, run its command on your own computer, or dismiss it.',
    adminDismiss: 'Dismiss',
    adminApprove: 'Approve',
    adminReject: 'Reject',
    adminApproved: '{title} was approved and published.',
    adminRejected: '{title} was rejected.',
    adminModelTitle: 'Recipe import model',
    adminModelDescription: 'The OpenRouter model that reads a page without recipe data and translates every submission.',
    adminModelLabel: 'OpenRouter model',
    adminModelSave: 'Save model',
    adminModelSaved: 'The model is saved.',
    adminModelNoKey: 'OPENROUTER_API_KEY is not set, so imports use recipe data on the page only until the key is added.',
    
    // Daily voting system
    dailyVote: {
      title: 'Daily Recipe Vote'
    }
  } satisfies UITranslations,
  
  de: {
    // Header
    recipeCollection: 'Rezeptsammlung',
    recipes: 'Rezepte',
    all: 'Alle',
    language: 'Sprache',
    cuisine: 'Küche',
    theme: 'Design',
    
    home: 'Start',
    navVote: 'Abstimmen',
    navSubmit: 'Rezept einreichen',
    skipToContent: 'Zum Inhalt springen',
    light: 'Hell',
    dark: 'Dunkel',
    system: 'System',
    minutes: 'Min.',
    filters: 'Filter',
    clearFilters: 'Filter zurücksetzen',
    ingredientsFilter: 'Zutaten',
    ingredientsFilterPlaceholder: 'Zutaten suchen',
    removeFilter: 'Entfernen',
    difficulty: 'Schwierigkeit',
    difficultyEasy: 'Einfach',
    difficultyMedium: 'Mittel',
    difficultyHard: 'Schwer',
    dietFilter: 'Ernährung und Unverträglichkeiten',
    dietVegetarian: 'Vegetarisch',
    dietVegan: 'Vegan',
    dietGlutenFree: 'Glutenfrei',
    dietDairyFree: 'Laktosefrei',
    dietNutFree: 'Nussfrei',
    dietEggFree: 'Eifrei',
    notVegan: 'Nicht vegan',
    totalTime: 'Gesamtzeit',
    preparationTime: 'Vorbereitungszeit',
    cookingTime: 'Kochzeit',
    rangeFrom: 'Von',
    rangeTo: 'Bis',
    rangeAny: 'Beliebig',
    hoursShort: 'Std.',
    servings: 'Portionen',
    servingsOriginal: 'Original',
    servingsSplit: 'Auf Portionen umrechnen',
    servingsFewer: 'Weniger Portionen',
    servingsMore: 'Mehr Portionen',
    unitsLabel: 'Einheiten',
    unitOriginal: 'Original',
    unitMetric: 'Metrisch',
    unitUs: 'US',
    resetAmounts: 'Zurück zu den Originalmengen',
    noFilterMatch: 'Kein Rezept passt zu diesen Filtern',
    timeFilter: 'Zeit',
    amountEstimated: 'geschätzt',
    close: 'Schließen',
    zoomImage: 'Bild vergrößern',
    retry: 'Erneut versuchen',
    notFoundTitle: 'Seite nicht gefunden',
    notFoundDescription: 'Diese Seite gibt es nicht oder sie ist umgezogen.',
    offlineTitle: 'Du bist offline',
    offlineDescription: 'Bereits geöffnete Rezepte kannst du weiter ansehen. Neue Rezepte kommen, sobald du wieder online bist.',
    statusOnline: 'Online',
    statusOffline: 'Offline',
    retryConnection: 'Verbindung erneut prüfen',
    connected: 'Verbunden',
    offlineBanner: 'Du bist offline, gespeicherte Inhalte werden gezeigt',
    updateAvailable: 'Eine neue Version ist verfügbar',
    update: 'Aktualisieren',
    recipeNotFound: 'Rezept nicht gefunden',
    
    // Filters
    english: '🇬🇧 English',
    german: '🇩🇪 Deutsch',
    japanese: '🇯🇵 日本語',
    thai: '🇹🇭 ไทย',
    
    // Recipe display
    viewRecipe: 'Rezept ansehen',
    loading: 'Rezepte werden geladen...',
    loadingMore: 'Weitere Rezepte werden geladen',
    allRecipesLoaded: 'Alle Rezepte geladen',
    error: 'Fehler beim Laden der Rezepte',
    noRecipes: 'Keine Rezepte verfügbar',
    noRecipesAvailable: 'Keine Rezepte in {language} verfügbar',
    searchLabel: 'Rezepte suchen',
    searchPlaceholder: 'Titel oder Zutat',
    noSearchResults: 'Keine Rezepte passen zur Suche',
    more: 'weitere',
    
    // Language detection
    languageAutoSet: 'Sprache automatisch auf {language} gesetzt',
    languageAutoSetDescription: 'Klicken zum Schließen',
    
    // Pagination
    previousPage: 'Zurück',
    nextPage: 'Weiter',
    page: 'Seite',
    of: 'von',
    
    // Recipe detail
    ingredients: 'Zutaten',
    instructions: 'Anweisungen',
    steps: 'Schritte',
    backToHome: 'Zurück zu Rezepten',
    step: 'Schritt',
    
    // Legal, source, submit and admin
    sourceHeading: 'Quelle',
    sourceNote: 'Dieses Rezept wurde zuerst auf {site} veröffentlicht. Text und Bilder stammen von dort und gehören ihren Urhebern.',
    sourceLink: 'Originalrezept auf {site} lesen',
    submitTitle: 'Rezept einreichen',
    submitIntro: 'Füge den Link zu einer Rezeptseite ein. Sie wird gelesen, ins Englische, Deutsche, Japanische, Thailändische und Italienische übersetzt und nach der Freigabe veröffentlicht.',
    submitPrivacyNote: 'Zum Lesen und Übersetzen wird der Text der Seite an einen Sprachmodell-Dienst gesendet (OpenRouter und die dahinterstehenden Modellanbieter). Einzelheiten stehen in der',
    submitPrivacyLink: 'Datenschutzerklärung',
    submitPreviewTitle: 'Einreichen ist in dieser Vorschau nicht möglich',
    submitPreviewDescription: 'Diese Kopie der Website hat keinen Server dahinter. Öffne die vollständige Website, um einen Rezeptlink einzureichen.',
    submitLinkLabel: 'Rezeptlink',
    submitLinkPlaceholder: 'https://example.com/mein-lieblingsrezept',
    submitLinkHint: 'Eine öffentliche http- oder https-Seite.',
    submitSend: 'Rezept importieren',
    submitWaiting: 'Wartet auf die Bearbeitung',
    submitReading: 'Seite wird gelesen',
    submitTranslating: 'Übersetzung ins Englische, Deutsche, Japanische, Thailändische und Italienische',
    submitProgress: 'Fortschritt des Imports',
    submitThanksTitle: 'Danke, dein Rezept wartet auf die Freigabe',
    submitThanksDescription: 'Es erscheint auf der Website, sobald es geprüft wurde.',
    submitAnother: 'Weiteren Link einreichen',
    submitFailedTitle: 'Dieser Link konnte nicht importiert werden',
    submitFailedFallback: 'Der Import wurde nicht abgeschlossen.',
    submitSavedAsSuggestion: 'Der Link ist als Vorschlag gespeichert und wird später angesehen.',
    submitTryAnother: 'Anderen Link versuchen',
    adminTitle: 'Rezepte freigeben',
    adminLoading: 'Wird geladen',
    adminOffTitle: 'Admin ist abgeschaltet',
    adminOffDescription: 'Setze RECIPES_ADMIN_TOKEN auf dem Server, um ihn einzuschalten.',
    adminTokenLabel: 'Admin-Token',
    adminSignIn: 'Anmelden',
    adminSignOut: 'Abmelden',
    adminEmptyTitle: 'Nichts wartet auf Freigabe',
    adminNotTranslated: 'Nicht übersetzt',
    adminSource: 'Quelle',
    adminSuggestionsTitle: 'Vorgeschlagene Links',
    adminSuggestionsHint: 'Diese konnten nicht importiert werden. Zum Hinzufügen den Befehl auf dem eigenen Rechner ausführen, sonst verwerfen.',
    adminDismiss: 'Verwerfen',
    adminApprove: 'Freigeben',
    adminReject: 'Ablehnen',
    adminApproved: '{title} wurde freigegeben und veröffentlicht.',
    adminRejected: '{title} wurde abgelehnt.',
    adminModelTitle: 'Modell für den Rezeptimport',
    adminModelDescription: 'Das OpenRouter-Modell, das Seiten ohne Rezeptdaten liest und jede Einsendung übersetzt.',
    adminModelLabel: 'OpenRouter-Modell',
    adminModelSave: 'Modell speichern',
    adminModelSaved: 'Das Modell ist gespeichert.',
    adminModelNoKey: 'OPENROUTER_API_KEY ist nicht gesetzt. Importe nutzen daher nur Rezeptdaten auf der Seite, bis der Schlüssel hinzugefügt wird.',
    
    // Daily voting system
    dailyVote: {
      title: 'Tägliche Rezept-Abstimmung'
    }
  } satisfies UITranslations,
  
  jp: {
    // Header
    recipeCollection: 'レシピコレクション',
    recipes: 'レシピ',
    all: 'すべて',
    language: '言語',
    cuisine: '料理',
    theme: 'テーマ',
    
    home: 'ホーム',
    navVote: '投票',
    navSubmit: 'レシピを投稿',
    skipToContent: '本文へ移動',
    light: 'ライト',
    dark: 'ダーク',
    system: 'システム',
    minutes: '分',
    filters: 'フィルター',
    clearFilters: 'フィルターを解除',
    ingredientsFilter: '材料',
    ingredientsFilterPlaceholder: '材料を検索',
    removeFilter: '削除',
    difficulty: '難易度',
    difficultyEasy: '簡単',
    difficultyMedium: '普通',
    difficultyHard: '難しい',
    dietFilter: '食事制限とアレルギー',
    dietVegetarian: 'ベジタリアン',
    dietVegan: 'ビーガン',
    dietGlutenFree: 'グルテンフリー',
    dietDairyFree: '乳製品不使用',
    dietNutFree: 'ナッツ不使用',
    dietEggFree: '卵不使用',
    notVegan: 'ビーガンではない',
    totalTime: '合計時間',
    preparationTime: '下準備の時間',
    cookingTime: '調理時間',
    rangeFrom: 'から',
    rangeTo: 'まで',
    rangeAny: '指定なし',
    hoursShort: '時間',
    servings: '人数',
    servingsOriginal: '元の量',
    servingsSplit: '人数に合わせる',
    servingsFewer: '人数を減らす',
    servingsMore: '人数を増やす',
    unitsLabel: '単位',
    unitOriginal: '元の単位',
    unitMetric: 'メートル法',
    unitUs: '米国式',
    resetAmounts: '元の量に戻す',
    noFilterMatch: '条件に合うレシピはありません',
    timeFilter: '時間',
    amountEstimated: '推定',
    close: '閉じる',
    zoomImage: '画像を拡大',
    retry: '再試行',
    notFoundTitle: 'ページが見つかりません',
    notFoundDescription: 'このページは存在しないか、移動しました。',
    offlineTitle: 'オフラインです',
    offlineDescription: '以前に開いたレシピは引き続き見られます。新しいレシピはオンラインに戻ると届きます。',
    statusOnline: 'オンライン',
    statusOffline: 'オフライン',
    retryConnection: '接続を再確認',
    connected: '接続しました',
    offlineBanner: 'オフラインです。保存済みの内容を表示しています',
    updateAvailable: '新しいバージョンがあります',
    update: '更新',
    recipeNotFound: 'レシピが見つかりません',
    
    // Filters
    english: '🇬🇧 English',
    german: '🇩🇪 Deutsch',
    japanese: '🇯🇵 日本語',
    thai: '🇹🇭 ไทย',
    
    // Recipe display
    viewRecipe: 'レシピを見る',
    loading: 'レシピを読み込み中...',
    loadingMore: 'さらにレシピを読み込み中',
    allRecipesLoaded: 'すべてのレシピを読み込みました',
    error: 'レシピの読み込みエラー',
    noRecipes: 'レシピが見つかりません',
    noRecipesAvailable: '{language}でのレシピがありません。',
    searchLabel: 'レシピを検索',
    searchPlaceholder: 'タイトルまたは材料',
    noSearchResults: '検索に一致するレシピがありません',
    more: 'その他',
    
    // Language detection
    languageAutoSet: 'お住まいの地域に基づいて言語が{language}に自動設定されました。',
    languageAutoSetDescription: '上で変更できます。',
    
    // Pagination
    previousPage: '前へ',
    nextPage: '次へ',
    page: 'ページ',
    of: 'の',
    
    // Recipe detail
    ingredients: '材料',
    instructions: '手順',
    steps: 'ステップ',
    backToHome: 'レシピ一覧に戻る',
    step: 'ステップ',
    
    // Legal, source, submit and admin
    sourceHeading: '出典',
    sourceNote: 'このレシピは最初に{site}で公開されました。文章と画像はそちらのもので、著作者に帰属します。',
    sourceLink: '{site}で元のレシピを読む',
    submitTitle: 'レシピを投稿',
    submitIntro: 'レシピページのリンクを貼ってください。内容を読み取り、英語、ドイツ語、日本語、タイ語、イタリア語に翻訳し、承認後に公開します。',
    submitPrivacyNote: '読み取りと翻訳のため、ページの文章は言語モデルのサービス(OpenRouterとその先のモデル提供元)に送信されます。詳しくは',
    submitPrivacyLink: 'プライバシーポリシー',
    submitPreviewTitle: 'このプレビューでは投稿できません',
    submitPreviewDescription: 'このサイトのコピーにはサーバーがありません。レシピのリンクを投稿するには本サイトを開いてください。',
    submitLinkLabel: 'レシピのリンク',
    submitLinkPlaceholder: 'https://example.com/my-favourite-recipe',
    submitLinkHint: '公開されているhttpまたはhttpsのページ。',
    submitSend: 'レシピを取り込む',
    submitWaiting: '順番待ち',
    submitReading: 'ページを読み取り中',
    submitTranslating: '英語、ドイツ語、日本語、タイ語、イタリア語に翻訳中',
    submitProgress: '取り込みの進行状況',
    submitThanksTitle: 'ありがとうございます。レシピは承認待ちです',
    submitThanksDescription: '確認でき次第、サイトに表示されます。',
    submitAnother: '別のリンクを投稿',
    submitFailedTitle: 'このリンクは取り込めませんでした',
    submitFailedFallback: '取り込みが完了しませんでした。',
    submitSavedAsSuggestion: 'リンクは提案として保存され、後で確認されます。',
    submitTryAnother: '別のリンクを試す',
    adminTitle: 'レシピの承認',
    adminLoading: '読み込み中',
    adminOffTitle: '管理画面は無効です',
    adminOffDescription: '有効にするには、サーバーでRECIPES_ADMIN_TOKENを設定してください。',
    adminTokenLabel: '管理トークン',
    adminSignIn: 'サインイン',
    adminSignOut: 'サインアウト',
    adminEmptyTitle: '承認待ちはありません',
    adminNotTranslated: '未翻訳',
    adminSource: '出典',
    adminSuggestionsTitle: '提案されたリンク',
    adminSuggestionsHint: '取り込めなかったリンクです。追加するには自分のパソコンでコマンドを実行してください。不要なら削除できます。',
    adminDismiss: '削除',
    adminApprove: '承認',
    adminReject: '却下',
    adminApproved: '{title}を承認して公開しました。',
    adminRejected: '{title}を却下しました。',
    adminModelTitle: 'レシピ取り込みモデル',
    adminModelDescription: 'レシピデータのないページを読み取り、すべての投稿を翻訳するOpenRouterモデルです。',
    adminModelLabel: 'OpenRouterモデル',
    adminModelSave: 'モデルを保存',
    adminModelSaved: 'モデルを保存しました。',
    adminModelNoKey: 'OPENROUTER_API_KEYが設定されていないため、キーが追加されるまで取り込みはページ上のレシピデータのみを使用します。',
    
    // Daily voting system
    dailyVote: {
      title: '今日のレシピ投票'
    }
  } satisfies UITranslations,
  
  th: {
    // Header
    recipeCollection: 'คอลเลกชันสูตรอาหาร',
    recipes: 'สูตรอาหาร',
    all: 'ทั้งหมด',
    language: 'ภาษา',
    cuisine: 'ประเภทอาหาร',
    theme: 'ธีม',
    
    home: 'หน้าหลัก',
    navVote: 'โหวต',
    navSubmit: 'ส่งสูตรอาหาร',
    skipToContent: 'ข้ามไปยังเนื้อหา',
    light: 'สว่าง',
    dark: 'มืด',
    system: 'ตามระบบ',
    minutes: 'นาที',
    filters: 'ตัวกรอง',
    clearFilters: 'ล้างตัวกรอง',
    ingredientsFilter: 'ส่วนผสม',
    ingredientsFilterPlaceholder: 'ค้นหาส่วนผสม',
    removeFilter: 'ลบ',
    difficulty: 'ความยาก',
    difficultyEasy: 'ง่าย',
    difficultyMedium: 'ปานกลาง',
    difficultyHard: 'ยาก',
    dietFilter: 'อาหารและอาการแพ้',
    dietVegetarian: 'มังสวิรัติ',
    dietVegan: 'วีแกน',
    dietGlutenFree: 'ปราศจากกลูเตน',
    dietDairyFree: 'ปราศจากนม',
    dietNutFree: 'ปราศจากถั่ว',
    dietEggFree: 'ปราศจากไข่',
    notVegan: 'ไม่ใช่วีแกน',
    totalTime: 'เวลารวม',
    preparationTime: 'เวลาเตรียม',
    cookingTime: 'เวลาปรุง',
    rangeFrom: 'ตั้งแต่',
    rangeTo: 'ถึง',
    rangeAny: 'ไม่จำกัด',
    hoursShort: 'ชม.',
    servings: 'จำนวนที่เสิร์ฟ',
    servingsOriginal: 'ต้นฉบับ',
    servingsSplit: 'ปรับตามจำนวนที่เสิร์ฟ',
    servingsFewer: 'ลดจำนวนที่เสิร์ฟ',
    servingsMore: 'เพิ่มจำนวนที่เสิร์ฟ',
    unitsLabel: 'หน่วย',
    unitOriginal: 'ต้นฉบับ',
    unitMetric: 'เมตริก',
    unitUs: 'สหรัฐ',
    resetAmounts: 'กลับไปใช้ปริมาณเดิม',
    noFilterMatch: 'ไม่มีสูตรที่ตรงกับตัวกรองนี้',
    timeFilter: 'เวลา',
    amountEstimated: 'โดยประมาณ',
    close: 'ปิด',
    zoomImage: 'ขยายรูปภาพ',
    retry: 'ลองอีกครั้ง',
    notFoundTitle: 'ไม่พบหน้านี้',
    notFoundDescription: 'หน้านี้ไม่มีอยู่หรือถูกย้ายแล้ว',
    offlineTitle: 'คุณออฟไลน์อยู่',
    offlineDescription: 'ยังเปิดดูสูตรที่เคยเปิดไว้ได้ สูตรใหม่จะมาเมื่อกลับมาออนไลน์',
    statusOnline: 'ออนไลน์',
    statusOffline: 'ออฟไลน์',
    retryConnection: 'ลองเชื่อมต่อใหม่',
    connected: 'เชื่อมต่อแล้ว',
    offlineBanner: 'คุณออฟไลน์อยู่ กำลังแสดงเนื้อหาที่บันทึกไว้',
    updateAvailable: 'มีเวอร์ชันใหม่',
    update: 'อัปเดต',
    recipeNotFound: 'ไม่พบสูตรอาหาร',
    
    // Filters
    english: '🇬🇧 English',
    german: '🇩🇪 Deutsch',
    japanese: '🇯🇵 日本語',
    thai: '🇹🇭 ไทย',
    
    // Recipe display
    viewRecipe: 'ดูสูตรอาหาร',
    loading: 'กำลังโหลดสูตรอาหาร...',
    loadingMore: 'กำลังโหลดสูตรอาหารเพิ่มเติม',
    allRecipesLoaded: 'โหลดสูตรอาหารทั้งหมดแล้ว',
    error: 'เกิดข้อผิดพลาดในการโหลดสูตรอาหาร',
    noRecipes: 'ไม่มีสูตรอาหารให้ดู',
    noRecipesAvailable: 'ไม่มีสูตรอาหารใน{language}',
    searchLabel: 'ค้นหาสูตรอาหาร',
    searchPlaceholder: 'ชื่อหรือส่วนผสม',
    noSearchResults: 'ไม่พบสูตรอาหารที่ตรงกับการค้นหา',
    more: 'เพิ่มเติม',
    
    // Language detection
    languageAutoSet: 'ตั้งค่าภาษาเป็น {language} โดยอัตโนมัติ',
    languageAutoSetDescription: 'คลิกเพื่อปิด',
    
    // Pagination
    previousPage: 'ก่อนหน้า',
    nextPage: 'ถัดไป',
    page: 'หน้า',
    of: 'จาก',
    
    // Recipe detail
    ingredients: 'ส่วนผสม',
    instructions: 'วิธีทำ',
    steps: 'ขั้นตอน',
    backToHome: 'กลับสู่หน้าหลัก',
    step: 'ขั้นตอนที่',
    
    // Legal, source, submit and admin
    sourceHeading: 'แหล่งที่มา',
    sourceNote: 'สูตรอาหารนี้เผยแพร่ครั้งแรกที่ {site} ข้อความและรูปภาพมาจากที่นั่นและเป็นของเจ้าของผลงาน',
    sourceLink: 'อ่านสูตรต้นฉบับที่ {site}',
    submitTitle: 'ส่งสูตรอาหาร',
    submitIntro: 'วางลิงก์หน้าสูตรอาหาร ระบบจะอ่าน แปลเป็นภาษาอังกฤษ เยอรมัน ญี่ปุ่น ไทย และอิตาลี แล้วเผยแพร่หลังได้รับการอนุมัติ',
    submitPrivacyNote: 'ข้อความของหน้าจะถูกส่งไปยังบริการโมเดลภาษา (OpenRouter และผู้ให้บริการโมเดลเบื้องหลัง) เพื่ออ่านและแปล ดูรายละเอียดใน',
    submitPrivacyLink: 'นโยบายความเป็นส่วนตัว',
    submitPreviewTitle: 'ส่งสูตรอาหารไม่ได้ในตัวอย่างนี้',
    submitPreviewDescription: 'เว็บไซต์ฉบับนี้ไม่มีเซิร์ฟเวอร์ ให้เปิดเว็บไซต์จริงเพื่อส่งลิงก์สูตรอาหาร',
    submitLinkLabel: 'ลิงก์สูตรอาหาร',
    submitLinkPlaceholder: 'https://example.com/my-favourite-recipe',
    submitLinkHint: 'หน้าเว็บสาธารณะแบบ http หรือ https',
    submitSend: 'นำเข้าสูตรอาหาร',
    submitWaiting: 'รอคิว',
    submitReading: 'กำลังอ่านหน้าเว็บ',
    submitTranslating: 'กำลังแปลเป็นภาษาอังกฤษ เยอรมัน ญี่ปุ่น ไทย และอิตาลี',
    submitProgress: 'ความคืบหน้าการนำเข้า',
    submitThanksTitle: 'ขอบคุณ สูตรอาหารของคุณรอการอนุมัติ',
    submitThanksDescription: 'จะแสดงบนเว็บไซต์เมื่อตรวจสอบแล้ว',
    submitAnother: 'ส่งลิงก์อื่น',
    submitFailedTitle: 'นำเข้าลิงก์นี้ไม่ได้',
    submitFailedFallback: 'การนำเข้าไม่เสร็จสิ้น',
    submitSavedAsSuggestion: 'บันทึกลิงก์ไว้เป็นข้อเสนอแล้ว และจะตรวจดูภายหลัง',
    submitTryAnother: 'ลองลิงก์อื่น',
    adminTitle: 'อนุมัติสูตรอาหาร',
    adminLoading: 'กำลังโหลด',
    adminOffTitle: 'ปิดการใช้งานผู้ดูแลอยู่',
    adminOffDescription: 'ตั้งค่า RECIPES_ADMIN_TOKEN บนเซิร์ฟเวอร์เพื่อเปิดใช้งาน',
    adminTokenLabel: 'โทเคนผู้ดูแล',
    adminSignIn: 'เข้าสู่ระบบ',
    adminSignOut: 'ออกจากระบบ',
    adminEmptyTitle: 'ไม่มีรายการรออนุมัติ',
    adminNotTranslated: 'ยังไม่ได้แปล',
    adminSource: 'แหล่งที่มา',
    adminSuggestionsTitle: 'ลิงก์ที่เสนอ',
    adminSuggestionsHint: 'ลิงก์เหล่านี้นำเข้าไม่ได้ หากต้องการเพิ่มให้รันคำสั่งบนคอมพิวเตอร์ของคุณ หรือกดยกเลิก',
    adminDismiss: 'ยกเลิก',
    adminApprove: 'อนุมัติ',
    adminReject: 'ปฏิเสธ',
    adminApproved: 'อนุมัติและเผยแพร่ {title} แล้ว',
    adminRejected: 'ปฏิเสธ {title} แล้ว',
    adminModelTitle: 'โมเดลนำเข้าสูตรอาหาร',
    adminModelDescription: 'โมเดล OpenRouter ที่อ่านหน้าที่ไม่มีข้อมูลสูตรอาหารและแปลทุกการส่ง',
    adminModelLabel: 'โมเดล OpenRouter',
    adminModelSave: 'บันทึกโมเดล',
    adminModelSaved: 'บันทึกโมเดลแล้ว',
    adminModelNoKey: 'ยังไม่ได้ตั้งค่า OPENROUTER_API_KEY การนำเข้าจะใช้ข้อมูลสูตรอาหารบนหน้าเว็บเท่านั้นจนกว่าจะเพิ่มคีย์',
    
    // Daily voting system
    dailyVote: {
      title: 'โหวตสูตรอาหารประจำวัน'
    }
  } satisfies UITranslations,

  it: {
    // Header
    recipeCollection: 'Raccolta di ricette',
    recipes: 'Ricette',
    all: 'Tutte',
    language: 'Lingua',
    cuisine: 'Cucina',
    theme: 'Tema',

    home: 'Home',
    navVote: 'Vota',
    navSubmit: 'Invia una ricetta',
    skipToContent: 'Vai al contenuto',
    light: 'Chiaro',
    dark: 'Scuro',
    system: 'Sistema',
    minutes: 'min',
    filters: 'Filtri',
    clearFilters: 'Azzera i filtri',
    ingredientsFilter: 'Ingredienti',
    ingredientsFilterPlaceholder: 'Cerca ingredienti',
    removeFilter: 'Rimuovi',
    difficulty: 'Difficoltà',
    difficultyEasy: 'Facile',
    difficultyMedium: 'Media',
    difficultyHard: 'Difficile',
    dietFilter: 'Dieta e intolleranze',
    dietVegetarian: 'Vegetariano',
    dietVegan: 'Vegano',
    dietGlutenFree: 'Senza glutine',
    dietDairyFree: 'Senza latticini',
    dietNutFree: 'Senza frutta a guscio',
    dietEggFree: 'Senza uova',
    notVegan: 'Non vegano',
    totalTime: 'Tempo totale',
    preparationTime: 'Tempo di preparazione',
    cookingTime: 'Tempo di cottura',
    rangeFrom: 'Da',
    rangeTo: 'A',
    rangeAny: 'Qualsiasi',
    hoursShort: 'h',
    servings: 'Porzioni',
    servingsOriginal: 'Originale',
    servingsSplit: 'Adatta alle porzioni',
    servingsFewer: 'Meno porzioni',
    servingsMore: 'Più porzioni',
    unitsLabel: 'Unità',
    unitOriginal: 'Originale',
    unitMetric: 'Metriche',
    unitUs: 'USA',
    resetAmounts: 'Torna alle quantità originali',
    noFilterMatch: 'Nessuna ricetta corrisponde a questi filtri',
    timeFilter: 'Tempo',
    amountEstimated: 'stimato',
    close: 'Chiudi',
    zoomImage: 'Ingrandisci l\'immagine',
    retry: 'Riprova',
    notFoundTitle: 'Pagina non trovata',
    notFoundDescription: 'Questa pagina non esiste o è stata spostata.',
    offlineTitle: 'Sei offline',
    offlineDescription: 'Puoi ancora sfogliare le ricette aperte in precedenza. Le nuove ricette arrivano quando torni online.',
    statusOnline: 'Online',
    statusOffline: 'Offline',
    retryConnection: 'Riprova la connessione',
    connected: 'Connesso',
    offlineBanner: 'Sei offline, vengono mostrati i contenuti salvati',
    updateAvailable: 'È disponibile una nuova versione',
    update: 'Aggiorna',
    recipeNotFound: 'Ricetta non trovata',

    // Filters
    english: '🇬🇧 English',
    german: '🇩🇪 Deutsch',
    japanese: '🇯🇵 日本語',
    thai: '🇹🇭 ไทย',

    // Recipe display
    viewRecipe: 'Vedi la ricetta',
    loading: 'Caricamento delle ricette...',
    loadingMore: 'Caricamento di altre ricette',
    allRecipesLoaded: 'Tutte le ricette sono caricate',
    error: 'Errore nel caricamento delle ricette',
    noRecipes: 'Nessuna ricetta disponibile',
    noRecipesAvailable: 'Nessuna ricetta disponibile in {language}',
    more: 'altro',

    // Language detection
    languageAutoSet: 'Lingua impostata automaticamente su {language}',
    languageAutoSetDescription: 'Clicca per chiudere',

    // Pagination
    previousPage: 'Precedente',
    nextPage: 'Successiva',
    page: 'Pagina',
    of: 'di',

    // Recipe detail
    ingredients: 'Ingredienti',
    instructions: 'Preparazione',
    steps: 'Passaggi',
    backToHome: 'Torna alla home',
    step: 'Passaggio',

    // Legal, source, submit and admin
    sourceHeading: 'Fonte',
    sourceNote: 'Questa ricetta è stata pubblicata per la prima volta su {site}. Testo e immagini provengono da lì e appartengono ai loro autori.',
    sourceLink: 'Leggi la ricetta originale su {site}',
    submitTitle: 'Invia una ricetta',
    submitIntro: 'Incolla il link a una pagina di ricetta. Viene letta, tradotta in inglese, tedesco, giapponese, tailandese e italiano, e pubblicata dopo l\'approvazione.',
    submitPrivacyNote: 'Per leggerla e tradurla, il testo della pagina viene inviato a un servizio di modelli linguistici (OpenRouter e i fornitori di modelli che ne fanno parte). I dettagli sono nell\'',
    submitPrivacyLink: 'informativa sulla privacy',
    submitPreviewTitle: 'L\'invio non è disponibile in questa anteprima',
    submitPreviewDescription: 'Questa copia del sito non ha un server. Apri il sito completo per inviare il link a una ricetta.',
    submitLinkLabel: 'Link della ricetta',
    submitLinkPlaceholder: 'https://example.com/la-mia-ricetta-preferita',
    submitLinkHint: 'Una pagina pubblica http o https.',
    submitSend: 'Importa la ricetta',
    submitWaiting: 'In attesa del proprio turno',
    submitReading: 'Lettura della pagina',
    submitTranslating: 'Traduzione in inglese, tedesco, giapponese, tailandese e italiano',
    submitProgress: 'Avanzamento dell\'importazione',
    submitThanksTitle: 'Grazie, la tua ricetta è in attesa di approvazione',
    submitThanksDescription: 'Comparirà sul sito non appena sarà stata controllata.',
    submitAnother: 'Invia un altro link',
    submitFailedTitle: 'Questo link non ha potuto essere importato',
    submitFailedFallback: 'L\'importazione non è stata completata.',
    submitSavedAsSuggestion: 'Il link è salvato come suggerimento, da controllare più tardi.',
    submitTryAnother: 'Prova un altro link',
    adminTitle: 'Approva le ricette',
    adminLoading: 'Caricamento',
    adminOffTitle: 'L\'amministrazione è disattivata',
    adminOffDescription: 'Imposta RECIPES_ADMIN_TOKEN sul server per attivarla.',
    adminTokenLabel: 'Token di amministrazione',
    adminSignIn: 'Accedi',
    adminSignOut: 'Esci',
    adminEmptyTitle: 'Nessuna ricetta in attesa di approvazione',
    adminNotTranslated: 'Non tradotta',
    adminSource: 'Fonte',
    adminSuggestionsTitle: 'Link suggeriti',
    adminSuggestionsHint: 'Questi non hanno potuto essere importati. Per aggiungerne uno, esegui il suo comando sul tuo computer, oppure scartalo.',
    adminDismiss: 'Scarta',
    adminApprove: 'Approva',
    adminReject: 'Rifiuta',
    adminApproved: '{title} è stata approvata e pubblicata.',
    adminRejected: '{title} è stata rifiutata.',
    adminModelTitle: 'Modello per l\'importazione',
    adminModelDescription: 'Il modello OpenRouter che legge una pagina senza dati di ricetta e traduce ogni invio.',
    adminModelLabel: 'Modello OpenRouter',
    adminModelSave: 'Salva il modello',
    adminModelSaved: 'Il modello è salvato.',
    adminModelNoKey: 'OPENROUTER_API_KEY non è impostata, quindi le importazioni usano solo i dati di ricetta presenti nella pagina finché la chiave non viene aggiunta.',

    searchLabel: 'Cerca ricette',
    searchPlaceholder: 'Titolo o ingrediente',
    noSearchResults: 'Nessuna ricetta corrisponde alla ricerca',

    // Daily voting system
    dailyVote: {
      title: 'Voto quotidiano della ricetta'
    }
  } satisfies UITranslations
}

export const i18n = createI18n({
  legacy: false,
  locale: 'en',
  fallbackLocale: 'en',
  messages
})

export default function useI18n() {
  return i18n.global
}

---
title: Alex がニジェールの求人応募フォームに対応しました
description: Alex がニジェールの応募フォームをフランス語か英語で、quartier と région まで入力します。CNI、CNSS、NIF の番号はあなたの手元に残ります。
date: 2026-12-27
author: Quanhex
tags:
  - プライバシー
  - 履歴書
translationKey: alex-in-niger
translatedFrom:
  language: en
  hash: 6b51309745e54167
draft: false
---

これまでも Alex でフランス語の CV（履歴書）と lettre de motivation（カバーレター）は作れましたが、ニジェールの応募フォームの入力はご自分でするしかありませんでした。こうしたフォームは、nom（姓）と prénoms（すべての名）、département（県）と région（州）、carte nationale d'identité（国民身分証）、そして多くの場合、situation matrimoniale（婚姻状況）や certificat médical（健康診断書）を尋ねることがあります。

今回のリリースで、これが変わります。Alex は「あなたの情報」で答えられるものを入力し、残りはあえてあなたにお返しします。ここでは、できること、Alex があなたに任せるものとその理由、そしてご協力のお願いをご紹介します。

## ニジェールでの応募でできること

**ニジェールを住んでいる国にした「あなたの情報」。** 設定、または初回セットアップで、住んでいる国としてニジェールを選べます。すると Alex は、現地での書き方に合わせて、通り、quartier（地区）、郵便番号（お持ちの場合）、市、région を尋ねます。選択肢には、七つの région とニアメがあります。

**Alex は求人がナイジェリアではなくニジェールのものだと判断します。** Alex は「Niamey」「Zinder」「Agadez」など、求人票の勤務地と、アドレスが `.ne` で終わるサイトから求人の国を判断します。「Minna, Niger」と「Niger State」（ナイジャ州）はナイジェリアに、「Omaha, NE」はアメリカのネブラスカ州にあります。「NE」だけでは十分ではないため、Alex は勤務地の残りの部分を見て、ほかに手がかりがなければ推測しません。

**quartier、ville、région を、それぞれの欄に。** commune（市町村）、ニアメの arrondissement communal（区）、département は「あなたの情報」にないため、Alex は quartier や région を入れる代わりに、あなたに確認します。boîte postale（私書箱）も、「Région d'origine」（出身の州）も確認します。出身の州は、いま住んでいる場所のことではないからです。

**prénoms は、すべて。** 「Prénoms」には保存した名がすべて、「Nom et prénoms」には姓を先にした氏名全体が入ります。「Nom de jeune fille」（旧姓）はあなたに任せます。

**入れるのは希望給与で、現在の給与ではありません。** 「Prétentions salariales」には、「あなたの情報」の希望給与が入ります。「Salaire actuel」（現在の給与）と「Dernier salaire」（直近の給与）は必ずあなたに確認します。「Salaire」だけの欄も、今の収入を意味することがあるため同じです。フォームが月額を求め、保存してあるのが年額の場合や、別の通貨の場合も、Alex はあなたに確認します。

**ほかに Alex が入力するもの。** 「入力を任せる」を選ぶと、Alex はメールアドレスと電話番号を入力します。「Téléphone fixe」（固定電話）、二つ目の電話、職場の電話の欄に、携帯電話の番号を入れることはありません。確認画面では、それぞれの答えの横にその出どころが表示されます。

**就労の許可は、国ごとに。** 「Êtes-vous autorisé à travailler au Niger ?」（ニジェールで働く許可がありますか）には、Alex はニジェールについて保存した許可だけをもとに答えます。UEMOA（西アフリカ経済通貨同盟）のような域内全体についての質問は、あなたに確認します。ニジェールは [2025 年 1 月に ECOWAS（西アフリカ諸国経済共同体）を脱退した](https://www.myjoyonline.com/ecowas-officially-withdraws-mali-niger-and-burkina-faso/)ため、以前は正しかった答えが、今は正しくないかもしれません。

**CV（履歴書）。** ニジェールの求人向けに書き出す履歴書は、設定で用紙サイズを選んでいない限り、[A4 用紙](https://en.wikipedia.org/wiki/ISO_216)を使います。[ある就職情報サイト](https://africarrieres.com/niger/fr/guide/pratique/rediger-cv)は、現地の CV に載せるものとして写真と生年月日を挙げています。Alex はこれらを入れず、雇用主が求める場合はご自分で加えるよう、確認画面でお知らせします。

## 対応している言語

Alex はフランス語と英語のフォームを読み取ります。[2025 年からハウサ語がニジェールの公用語、フランス語が作業言語](https://assets.publishing.service.gov.uk/media/690dd8ca43f8a163237298bd/Niger_Toponymic_Factfile.pdf)となっていますが、フランス語は今も学校や行政で広く使われています。Alex はまだ、ハウサ語、ザルマ語、そのほかの国内の言語を読めません。そうしたフォームでは、読めないラベルについてあなたに尋ね、わからないボタンは押しません。

## Alex があなたに任せるもの、その理由

- **ID 番号と銀行口座情報：** carte nationale d'identité（国民身分証）、CNSS（社会保険機関）の番号、NIF（納税者番号）、ANPE（公共職業紹介機関）の番号、パスポート番号と運転免許証番号、RIB（口座情報）またはモバイルマネーの口座。
- **あなたが誰か：** 性別、国籍、ethnie（民族）、宗教、政治、労働組合への加入、社会的出自、性的指向。
- **健康と家族：** 障害、健康状態、certificat médical（健康診断書）、鎌状赤血球症や HIV 感染の有無、妊娠、生年月日と出生地、年齢、situation matrimoniale（婚姻状況）、お子さん、ご両親の名前、「personne à contacter」（連絡先となる人）。
- **あなたの状況：** casier judiciaire（犯罪経歴証明）、滞在許可または就労許可、兵役。

この点で、法律はあなたの味方です。[労働法典を施行する政令](https://faolex.fao.org/docs/pdf/Ner184162.pdf)（第 4 条）は、人種、肌の色、性別、年齢、宗教、政治的意見、国民的出身、社会的出自、障害、鎌状赤血球症、HIV またはエイズ、労働組合への加入による雇用上の差別を禁じています。一覧の残りは Alex 独自のルールです。

フォームがこうしたことを尋ねると、Alex はその欄を空けたままにし、フォーム上のラベルのまま、次の一覧に載せます：**「送信する前に、次の項目はご自分で入力してください」**。その答えは、ブラウザーのウィンドウでご自分で入力します。

Alex は、公的な ID 番号、支払い情報、生年月日を決して保存しないように作られています。従来の身分証も、2026 年 3 月に始まった[サヘル諸国同盟の生体認証カード](https://learn.idtechwire.com/cards/niger-aes-biometric-national-identity-card-2026-03-30)も同じです。

Alex が保存する情報はあなたのコンピューターの中にとどまり、システムが対応していれば暗号化されたデータベースに入ります。AI モデルには連絡先や住所の代わりにプレースホルダーが渡されます。しくみは[プライバシー・バイ・デザインのページ](/privacy-by-design)で説明しています。

## Alex は今も応募を送信しません

**Alex が応募を送信することは決してありません。** Alex は最後のボタン（「Envoyer ma candidature」など）の手前で止まり、何を入力したかを示し、あなたに残された項目を一覧にします。準備ができたら、ご自分で送信ボタンを押してください。ブラウザーエージェントも任意です。Alex が書いた書類を使って、手作業で応募することもできます。

## ニジェールの方による確認は、まだこれから

この対応は、上記の政令や、[ニアメの EU 代表部のインターンシップ応募用紙](https://www.eeas.europa.eu/sites/default/files/documents/2023/Niger_Formulaire%20de%20candidature%20pour%20stage%20subven.docx)など、公開されている情報源をもとに作りました。それぞれ、私たちが読んだ日付とともに Alex のコードに記録しています。CNSS 番号と NIF の形式についての情報源は見つかりませんでした。ニジェールに住んでこうしたフォームを入力している方には、まだ誰にもラベルを確認していただけていません。

そのため、住んでいる国がニジェールの場合、「あなたの情報」に注意書きと **問題を報告** のリンクが表示されます。リンクを押すと、私たち宛てのメッセージが入った状態でお使いのメールアプリが開きます。Alex 自体は何も送信しません。欄のラベルを添えた一行のメールでも助かります。

## 今後の予定

今回のリリースでは、[ベナン](/blog/alex-in-benin)、[トーゴ](/blog/alex-in-togo)、[チャド](/blog/alex-in-chad)、[ギニア](/blog/alex-in-guinea)、[中央アフリカ共和国](/blog/alex-in-central-african-republic)にも対応しました。[マリ](/blog/alex-in-mali)と[ブルキナファソ](/blog/alex-in-burkina-faso)には、Alex はすでに対応しています。次は、ほかの国々です。

## まとめ

Alex は、ニジェールの応募フォームに、nom、prénoms、メールアドレス、電話番号、希望給与、そして quartier と région を含む住所を入力するようになりました。département、commune、現在の給与はあなたに確認します。CNI、CNSS 番号、NIF、situation matrimoniale などの個人的な答えはあなたの手元に残り、Alex が送信ボタンを押すことは決してありません。

[Alex をダウンロード](/download)して、次のニジェールでの応募でお試しください。Alex があなたの情報をどのようにコンピューター内にとどめるかは、[プライバシー・バイ・デザインのページ](/privacy-by-design)でご覧いただけます。

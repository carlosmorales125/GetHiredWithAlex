---
title: Alex がニカラグアの求人応募フォームに対応しました
description: Alex がニカラグアの応募フォームをスペイン語か英語で、municipio と departamento まで入力します。cédula などの個人情報はあなたの手元に残ります。
date: 2026-12-25
author: Quanhex
tags:
  - プライバシー
  - 履歴書
translationKey: alex-in-nicaragua
translatedFrom:
  language: en
  hash: eb70f8badb1a306a
draft: false
---

これまでも Alex でスペイン語の currículum（履歴書）とカバーレターは作れましたが、ニカラグアの solicitud de empleo（求職申込書）の入力はご自分でするしかありませんでした。こうしたフォームは、cédula（身分証）と INSS（社会保障）の番号、目印からの道順で伝える住所と barrio（地区）、municipio（市）、departamento（県）、そして多くの場合、家族の情報と récord de policía（警察の無犯罪証明書）も尋ねます。

今回のリリースで、これが変わります。Alex は「あなたの情報」で答えられるものを入力し、残りはあえてあなたにお返しします。ここでは、できること、Alex があなたに任せるものとその理由、そしてご協力のお願いをご紹介します。

## ニカラグアでの応募でできること

**ニカラグアを住んでいる国にした「あなたの情報」。** 設定、または初回セットアップで、住んでいる国としてニカラグアを選べます。すると Alex は、ニカラグアの番号に見えない電話番号があればお知らせし、barrio、市、departamento、郵便番号を含む住所を尋ねます。

**Alex は求人がニカラグアのものだと判断します。** Alex は「Managua」「Estelí」「León, Nicaragua」など、求人票の勤務地と、アドレスが `.ni` で終わるサイトから求人の国を判断します。複数の土地で使われる名前もあります。「León」と「Granada」だけではスペインの都市でもあるため、Alex は推測しません。「Belfast, NI」はニカラグアではなく、北アイルランドです。

**住所は、あなたの伝え方のままに。** 「De la iglesia 1c al este, 1/2c al norte」のような目印からの道順は、入力したとおりに保たれ、「Dirección」「Dirección exacta」「Dirección domiciliar」に入ります。「Municipio」には市、「Departamento」には departamento、「Barrio」には barrio が入ります。

**推測せずに Alex が確認するもの。** 「あなたの情報」は Managua の distrito（区）や固定電話の番号を保存しないため、「Distrito」と「Teléfono convencional」はあなたに確認します。「Dirección según cédula」（身分証に記載された住所）も、今お住まいの場所とは違うことがあるため、同じように確認します。

**入れるのは希望給与で、これまでの給与ではありません。** 「Pretensión salarial」には、「あなたの情報」の希望給与が入ります。「Salario actual」のように現在または直近の給与を尋ねる欄は、必ずあなたに確認します。

**ほかに Alex が入力するもの。** 「入力を任せる」を選ぶと、Alex は名（nombres）、姓（apellidos）、メールアドレス、携帯電話番号を入力します。確認画面では、それぞれの答えの横にその出どころが表示されます。

**currículum（履歴書）。** ニカラグアの求人向けに書き出す履歴書は、設定で用紙サイズを選んでいない限り、[US レターサイズの用紙](<https://en.wikipedia.org/wiki/Letter_(paper_size)>)を使います。ニカラグアの雇用主が何を求めるかについて、一般的な手引きは見つかりませんでした。私たちが読んだ唯一の公式の書式である [UNAN-Managua の医学専門課程向けのもの](https://www.unan.edu.ni/wp-content/uploads/metodologia_ingreso_especialidades_medicos_quirurgicas_admision-_2026.pdf)は、生年月日を尋ねています。そのため確認画面では、生年月日を求める雇用主がいるかもしれないことをお知らせします。Alex は入れません。追加するかどうかは、あなたが決めてください。

## Alex があなたに任せるもの、その理由

- **ID 番号と銀行口座情報：** cédula、cédula de residencia（在留カード）、RUC（納税者番号）、INSS、パスポート、運転免許証の番号、銀行口座または IBAN。
- **あなたが誰か：** 性別、国籍、民族、宗教、政治、労働組合への加入、性的指向。
- **健康と家族：** 障害、病気、血液型、妊娠、生年月日と出生地、年齢、婚姻状況（estado civil）、子どもと扶養家族、両親や配偶者の名前。
- **あなたの状況：** 警察の無犯罪証明書（récord de policía）または素行証明書（certificado de conducta）、健康証明書（certificado de salud）、兵役。

そのいくつかについては、ニカラグアの法律があなたの味方です。[法律 Ley 648](https://siteal.iiep.unesco.org/sites/default/files/sit_accion_files/ley_648.pdf) は、求人で性別を基準にしてはならず、採用にあたって妊娠検査を求めてはならないと定めています。[法律 Ley 787](https://nicaragua.justia.com/nacionales/leyes/ley-de-proteccion-de-datos-personales-mar-29-2012/gdoc) は、民族的出自、政治、宗教、労働組合への加入、健康、性生活、犯罪歴、財務情報を機微なデータとしています。一覧の残りは Alex 独自のルールです。

フォームがこうしたことを尋ねると、Alex はその欄を空けたままにし、フォーム上のラベルのまま、次の一覧に載せます：**「送信する前に、次の項目はご自分で入力してください」**。その答えは、ブラウザーのウィンドウでご自分で入力します。

cédula の扱いに注意したいのには、もっともな理由があります。[法律により](https://nicaragua.justia.com/nacionales/leyes/ley-de-identificacion-ciudadana-mar-5-1993/gdoc)、その番号には、生まれた municipio と生年月日が含まれているのです。

Alex が保存する情報はあなたのコンピューターの中にとどまり、システムが対応していれば暗号化されたデータベースに入ります。AI モデルには連絡先や住所の代わりにプレースホルダーが渡されます。しくみは[プライバシー・バイ・デザインのページ](/privacy-by-design)で説明しています。

## Alex は今も応募を送信しません

**Alex が応募を送信することは決してありません。** Alex は最後のボタン（「Enviar solicitud」など）の手前で止まり、何を入力したかを示し、あなたに残された項目を一覧にします。準備ができたら、ご自分で送信ボタンを押してください。ブラウザーエージェントも任意です。Alex が書いた書類を使って、手作業で応募することもできます。

## ニカラグアの方による確認は、まだこれから

ニカラグアへの対応は、上記の法律、ある大学と保健省の書式、郵便連合の住所の手引きなど、公開されている情報源をもとに作りました。それぞれ、私たちが読んだ日付とともに Alex のコードに記録しています。INSS の番号の書き方など、確認できなかったこともあります。ニカラグアに住んでこうしたフォームを入力している方には、まだ誰にもラベルを確認していただけていません。

そのため、住んでいる国がニカラグアの場合、「あなたの情報」に注意書きと **問題を報告** のリンクが表示されます。リンクを押すと、私たち宛てのメッセージが入った状態でお使いのメールアプリが開きます。Alex 自体は何も送信しません。欄のラベルを添えた一行のメールでも助かります。

## 今後の予定

今回のリリースでは、[エルサルバドル](/blog/alex-in-el-salvador)、[ホンジュラス](/blog/alex-in-honduras)、[パナマ](/blog/alex-in-panama)、[パラグアイ](/blog/alex-in-paraguay)、[ベネズエラ](/blog/alex-in-venezuela)にも対応し、それぞれに記事があります。[スペイン](/blog/alex-in-spain)、[メキシコ](/blog/alex-in-mexico)、[アルゼンチン](/blog/alex-in-argentina)、[チリ](/blog/alex-in-chile)、[コロンビア](/blog/alex-in-colombia)、[ペルー](/blog/alex-in-peru)、[エクアドル](/blog/alex-in-ecuador)、[ウルグアイ](/blog/alex-in-uruguay)、[グアテマラ](/blog/alex-in-guatemala)、[コスタリカ](/blog/alex-in-costa-rica)、[ボリビア](/blog/alex-in-bolivia)、[ドミニカ共和国](/blog/alex-in-dominican-republic)の求人応募には、Alex はすでに対応しています。

## まとめ

Alex は、ニカラグアの応募フォームに、名前、メールアドレス、電話番号、希望給与、そして barrio、municipio、departamento を含む住所を入力するようになりました。distrito、固定電話、現在の給与はあなたに確認します。cédula、RUC、INSS の番号、récord de policía などの個人的な答えはあなたの手元に残り、Alex が送信ボタンを押すことは決してありません。

次のニカラグアでの応募に向けて [Alex をダウンロード](/download)してください。Alex があなたの情報をどのようにコンピューター内にとどめるかは、[プライバシー・バイ・デザインのページ](/privacy-by-design)でご覧いただけます。

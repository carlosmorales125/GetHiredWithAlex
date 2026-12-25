---
title: Alex がパナマの求人応募フォームに対応しました
description: Alex がパナマの応募フォームをスペイン語か英語で、provincia と barriada まで入力します。cédula や RUC などの個人情報はあなたの手元に残ります。
date: 2026-12-25
author: Quanhex
tags:
  - プライバシー
  - 履歴書
translationKey: alex-in-panama
translatedFrom:
  language: en
  hash: 5f3d5d091496aed5
draft: false
---

これまでも Alex でスペイン語の hoja de vida（履歴書）とカバーレターは作れましたが、パナマの solicitud de empleo（求職申込書）の入力はご自分でするしかありませんでした。こうしたフォームは、cédula（身分証）と seguro social（社会保障番号）、provincia（県）、distrito（郡）、corregimiento（distrito の中の小さな行政区）を含む住所、そして多くの場合、扶養家族と historial policivo（警察の記録）も尋ねます。

今回のリリースで、これが変わります。Alex は「あなたの情報」で答えられるものを入力し、残りはあえてあなたにお返しします。ここでは、できること、Alex があなたに任せるものとその理由、そしてご協力のお願いをご紹介します。

## パナマでの応募でできること

**パナマを住んでいる国にした「あなたの情報」。** 設定、または初回セットアップで、住んでいる国としてパナマを選べます。すると Alex は、パナマの番号に見えない電話番号があればお知らせし、barriada（住宅地区）、市、provincia または comarca（先住民族の自治区域）を含む住所を尋ねます。

**Alex は求人がパナマのものだと判断します。** Alex は「Ciudad de Panamá」「David, Chiriquí」「Panama City, Panama」など、求人票の勤務地と、アドレスが `.pa` で終わるサイトから求人の国を判断します。「Panama City, FL」はフロリダ州で、「Panama City」だけではどちらの可能性もあるため、Alex は推測しません。コンマのあとの「PA」がパナマを指すのは、パナマの地名に続くときだけです。「Philadelphia, PA」は今もペンシルベニア州です。

**distrito と corregimiento は、推測せずに確認します。** 「Provincia o comarca」には provincia、「Barriada」や「Urbanización」には barriada、「Dirección residencial」には通りと家の番号が入ります。「あなたの情報」は distrito と corregimiento を保存しないため、Alex はあなたに確認し、代わりに市や barriada を入れることは決してありません。

**入れるのは希望給与で、これまでの給与ではありません。** 「Salario al que aspira」には、「あなたの情報」の希望給与が入ります。「Salario actual」のように現在または直近の給与を尋ねる欄は、必ずあなたに確認します。

**ほかに Alex が入力するもの。** 「入力を任せる」を選ぶと、Alex は名（nombre）、姓（apellidos）、メールアドレス、携帯電話番号（celular）を入力します。「Teléfono residencial」（自宅の電話）は、保存した番号が携帯電話かもしれないため、あなたに確認します。確認画面では、それぞれの答えの横にその出どころが表示されます。

**hoja de vida（履歴書）。** パナマの求人向けに書き出す履歴書は、設定で用紙サイズを選んでいない限り、[US レターサイズの用紙](<https://en.wikipedia.org/wiki/Letter_(paper_size)>)を使います。写真についての助言は分かれています。[Panamá América](https://www.panamaamerica.com.pa/variedades/una-hoja-de-vida-exitosa-1138374) は仕事によるとし、[パナマ運河の手引き](https://empleos.pancanal.com/assets/file/ebf329cc-1e59-4832-f14c-08de8e332b4a/INSTRUCTIVO_CV%202.pdf)は写真を入れないよう求めています。そのため確認画面では、写真を求める雇用主がいるかもしれないことをお知らせします。Alex は入れません。追加するかどうかは、あなたが決めてください。

## Alex があなたに任せるもの、その理由

- **ID 番号と銀行口座情報：** cédula または carné migratorio（移民カード）、RUC（納税者番号）とその DV（チェックディジット）、seguro social、パスポート、運転免許証の番号、銀行口座。
- **あなたが誰か：** 性別、国籍、民族や先住民族、宗教、政治、労働組合への加入、性的指向。
- **健康と家族：** 障害、血液型、妊娠、生年月日と出生地、年齢、婚姻状況（estado civil）、子どもと扶養家族、両親や配偶者の名前。
- **あなたの状況：** 犯罪歴と警察の記録（historial penal y policivo）、健康カード（carné de salud）、兵役。

そのいくつかについては、パナマの法律があなたの味方です。[2005 年の法律 Ley 11](https://panama.justia.com/federales/leyes/11-de-2005-apr-27-2005/gdoc) は、人種、出生、障害、社会階級、性別、宗教、政治的思想による職場での差別と、特定の年齢を条件とする求人を禁じています。[2019 年の法律 Ley 81](https://www.superbancos.gob.pa/documentos/sac/leyes/ley_2019_645_3008.pdf) は、民族的出自、信条、労働組合への加入、政治、健康、性生活を機微なデータとしています。一覧の残りは Alex 独自のルールです。

フォームがこうしたことを尋ねると、Alex はその欄を空けたままにし、フォーム上のラベルのまま、次の一覧に載せます：**「送信する前に、次の項目はご自分で入力してください」**。その答えは、ブラウザーのウィンドウでご自分で入力します。

Alex が保存する情報はあなたのコンピューターの中にとどまり、システムが対応していれば暗号化されたデータベースに入ります。AI モデルには連絡先や住所の代わりにプレースホルダーが渡されます。しくみは[プライバシー・バイ・デザインのページ](/privacy-by-design)で説明しています。

## Alex は今も応募を送信しません

**Alex が応募を送信することは決してありません。** Alex は最後のボタン（「Enviar hoja de vida」など）の手前で止まり、何を入力したかを示し、あなたに残された項目を一覧にします。準備ができたら、ご自分で送信ボタンを押してください。ブラウザーエージェントも任意です。Alex が書いた書類を使って、手作業で応募することもできます。

## パナマの方による確認は、まだこれから

パナマへの対応は、上記の法律、司法機関の[応募用紙](https://www.organojudicial.gob.pa/uploads/blogs.dir/1/2025/07/406/banco-de-datos-aprobado-2024.pdf)、税務当局による [cédula と RUC の説明](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/panama-tin.pdf)など、公開されている情報源をもとに作りました。それぞれ、私たちが読んだ日付とともに Alex のコードに記録しています。seguro social の番号の書き方など、確認できなかったこともあります。パナマに住んでこうしたフォームを入力している方には、まだ誰にもラベルを確認していただけていません。

そのため、住んでいる国がパナマの場合、「あなたの情報」に注意書きと **問題を報告** のリンクが表示されます。リンクを押すと、私たち宛てのメッセージが入った状態でお使いのメールアプリが開きます。Alex 自体は何も送信しません。欄のラベルを添えた一行のメールでも助かります。

## 今後の予定

今回のリリースでは、[エルサルバドル](/blog/alex-in-el-salvador)、[ホンジュラス](/blog/alex-in-honduras)、[ニカラグア](/blog/alex-in-nicaragua)、[パラグアイ](/blog/alex-in-paraguay)、[ベネズエラ](/blog/alex-in-venezuela)にも対応し、それぞれに記事があります。[スペイン](/blog/alex-in-spain)、[メキシコ](/blog/alex-in-mexico)、[アルゼンチン](/blog/alex-in-argentina)、[チリ](/blog/alex-in-chile)、[コロンビア](/blog/alex-in-colombia)、[ペルー](/blog/alex-in-peru)、[エクアドル](/blog/alex-in-ecuador)、[ウルグアイ](/blog/alex-in-uruguay)、[グアテマラ](/blog/alex-in-guatemala)、[コスタリカ](/blog/alex-in-costa-rica)、[ボリビア](/blog/alex-in-bolivia)、[ドミニカ共和国](/blog/alex-in-dominican-republic)の求人応募には、Alex はすでに対応しています。

## まとめ

Alex は、パナマの応募フォームに、名前、メールアドレス、携帯電話番号、希望給与、そして provincia と barriada を含む住所を入力するようになりました。distrito、corregimiento、現在の給与はあなたに確認します。cédula、RUC、seguro social、historial policivo などの個人的な答えはあなたの手元に残り、Alex が送信ボタンを押すことは決してありません。

次のパナマでの応募に向けて [Alex をダウンロード](/download)してください。Alex があなたの情報をどのようにコンピューター内にとどめるかは、[プライバシー・バイ・デザインのページ](/privacy-by-design)でご覧いただけます。

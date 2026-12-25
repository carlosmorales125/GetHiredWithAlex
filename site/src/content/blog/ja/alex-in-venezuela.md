---
title: Alex がベネズエラの求人応募フォームに対応しました
description: Alex がベネズエラの応募フォームをスペイン語か英語で、urbanización、市、estado まで入力します。cédula や RIF などの個人的な答えはあなたの手元に残ります。
date: 2026-12-25
author: Quanhex
tags:
  - プライバシー
  - 履歴書
translationKey: alex-in-venezuela
translatedFrom:
  language: en
  hash: 86192688f9f3919b
draft: false
---

これまでも Alex でスペイン語の currículum（履歴書）とカバーレターは作れましたが、ベネズエラの応募フォームの入力はご自分でするしかありませんでした。こうしたフォームは、V か E の付いた cédula（身分証）、RIF（納税者番号）、urbanización（住宅地区）、municipio（市町村）、estado（州）、そして多くの場合、carga familiar（扶養家族）も尋ねます。

今回のリリースで、これが変わります。Alex は「あなたの情報」で答えられるものを入力し、残りはあえてあなたにお返しします。ここでは、できること、Alex があなたに任せるものとその理由、そしてご協力のお願いをご紹介します。

## ベネズエラでの応募でできること

**ベネズエラを住んでいる国にした「あなたの情報」。** 設定、または初回セットアップで、住んでいる国としてベネズエラを選べます。すると Alex は、通りと建物、urbanización または sector（区域）、市、郵便番号、estado を尋ねます。estado は現在の名前で載っているため、Vargas ではなく La Guaira があります。

**Alex は求人がベネズエラのものだと判断します。** Alex は「Caracas」「Maracaibo」「Valencia, Carabobo」など、求人票の勤務地と、アドレスが `.ve` で終わるサイトから求人の国を判断します。「Valencia」「Mérida」「Trujillo」だけでは複数の国にある地名なので、Alex は推測しません。「Barcelona」だけならスペインの都市、「Barcelona, Anzoátegui」ならベネズエラの都市として読み取ります。

**住所の各部分を、それぞれの欄に。** 「Dirección de habitación」には通りと建物、「Urbanización」と「Sector」には urbanización、「Estado」には estado、「Zona postal」には郵便番号が入ります。「あなたの情報」は municipio と parroquia（municipio の中の小さな行政区）を保存しないため、Alex は近いものを入れる代わりに、あなたに確認します。

**電話番号は二つ。同じ番号を二度は入れません。** 「Teléfono celular」には、あなたの電話番号が入ります。自宅の電話を指す「Teléfono habitación」は、あなたに確認します。

**入れるのは希望給与で、これまでの給与ではありません。** 「Sueldo al que aspira」には、「あなたの情報」の希望給与が入ります。現在または直近の給与を尋ねる欄は、必ずあなたに確認します。

**ほかに Alex が入力するもの。** 「入力を任せる」を選ぶと、Alex は名（nombres）、姓（apellidos）、メールアドレスを入力します。確認画面では、それぞれの答えの横にその出どころが表示されます。

**currículum（履歴書）。** ベネズエラの求人向けに書き出す履歴書は、設定で用紙サイズを選んでいない限り、レターサイズの用紙（tamaño carta）を使います。[ある大学の応募用紙](http://login.unica.edu.ve/descargas/p_solicitud_empleo.pdf)のように、写真と生年月日を求める雇用主もいます。Alex はどちらも入れず、確認画面でそのことをお知らせするので、あなたが決められます。

## Alex があなたに任せるもの、その理由

- **ID 番号と銀行口座情報：** cédula de identidad、RIF、IVSS（社会保険）の被保険者番号、パスポート番号と運転免許証番号、銀行口座、pago móvil（携帯電話による銀行送金）の情報。
- **あなたが誰か：** 性別、民族、国籍、宗教、政治、労働組合への加入、性的指向、そして Carnet de la Patria（「祖国カード」）。
- **健康と家族：** 障害、血液型、妊娠、生年月日と出生地、年齢、婚姻状況（estado civil）、扶養家族（carga familiar）。
- **あなたの状況：** IVSS や FAOV（住宅積立基金）への登録、犯罪歴、兵役登録。

この点で、ベネズエラの法律はあなたの味方です。[労働法（LOTTT）](https://mronline.org/wp-content/uploads/2018/12/lott_tabloideminciweb.pdf)は第 21 条で、人種、性別、年齢、婚姻状況、労働組合への加入、宗教、政治的意見、国籍、性的指向、障害、社会的出自による、就業の機会における差別を禁じています。求人の応募用紙がこれに反してはならず、犯罪歴を理由に職場で差別されてはならないとも定めています。一覧の残りは Alex 独自のルールです。

Carnet de la Patria が一覧にあるのは、ベネズエラの団体 Acceso a la Justicia によると、このカードが[人々の投票行動を追跡する](https://accesoalajusticia.org/regimen-institucionalizo-carnet-patria-para-intimidar-discriminar-poblacion/)ために使われてきたからです。答えるかどうかを決めるのはあなたで、Alex ではありません。

フォームがこうしたことを尋ねると、Alex はその欄を空けたままにし、フォーム上のラベルのまま、次の一覧に載せます：**「送信する前に、次の項目はご自分で入力してください」**。その答えは、ブラウザーのウィンドウでご自分で入力します。

Alex は、公的な ID 番号、支払い情報、生年月日を決して保存しないように作られています。Alex が保存する情報はあなたのコンピューターの中にとどまり、システムが対応していれば暗号化されたデータベースに入ります。AI モデルには連絡先や住所の代わりにプレースホルダーが渡されます。しくみは[プライバシー・バイ・デザインのページ](/privacy-by-design)で説明しています。

## Alex は今も応募を送信しません

**Alex が応募を送信することは決してありません。** Alex は最後のボタン（「Postularme」や「Enviar」など）の手前で止まり、何を入力したかを示し、あなたに残された項目を一覧にします。準備ができたら、ご自分で送信ボタンを押してください。ブラウザーエージェントも任意です。Alex が書いた書類を使って、手作業で応募することもできます。

## ベネズエラの方による確認は、まだこれから

ベネズエラへの対応は、労働法、憲法、ある大学の応募用紙など、公開されている情報源をもとに作りました。それぞれ、私たちが読んだ日付とともに Alex のコードに記録しています。cédula が何桁なのか、RIF の最後の桁がどう計算されるのかについては、公式の文書が見つかりませんでした。ベネズエラに住んでこうしたフォームを入力している方には、まだ誰にもラベルを確認していただけていません。

そのため、住んでいる国がベネズエラの場合、「あなたの情報」に注意書きと **問題を報告** のリンクが表示されます。リンクを押すと、私たち宛てのメッセージが入った状態でお使いのメールアプリが開きます。Alex 自体は何も送信しません。欄のラベルを添えた一行のメールでも助かります。

## 今後の予定

今回のリリースでは、[エルサルバドル](/blog/alex-in-el-salvador)、[ホンジュラス](/blog/alex-in-honduras)、[ニカラグア](/blog/alex-in-nicaragua)、[パナマ](/blog/alex-in-panama)、[パラグアイ](/blog/alex-in-paraguay)にも対応し、それぞれに記事があります。隣国の[コロンビア](/blog/alex-in-colombia)と[ブラジル](/blog/alex-in-brazil)、そして[エクアドル](/blog/alex-in-ecuador)、[ペルー](/blog/alex-in-peru)、[ドミニカ共和国](/blog/alex-in-dominican-republic)、[スペイン](/blog/alex-in-spain)などのスペイン語圏の国々の求人応募には、Alex はすでに対応しています。

## まとめ

Alex は、ベネズエラの応募フォームに、名前、メールアドレス、携帯電話番号、希望給与、そして urbanización、市、estado、zona postal を含む住所を入力するようになりました。municipio、parroquia、自宅の電話、直近の給与はあなたに確認します。cédula、RIF などの個人的な答えはあなたの手元に残り、Alex が送信ボタンを押すことは決してありません。

次のベネズエラでの応募に向けて [Alex をダウンロード](/download)してください。Alex があなたの情報をどのようにコンピューター内にとどめるかは、[プライバシー・バイ・デザインのページ](/privacy-by-design)でご覧いただけます。

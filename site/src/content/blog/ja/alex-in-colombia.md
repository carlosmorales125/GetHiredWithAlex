---
title: Alex がコロンビアの求人応募フォームに対応しました
description: Alex がコロンビアの応募フォームをスペイン語か英語で、barrio、municipio、departamento まで入力します。cédula や EPS などの個人情報はあなたの手元に残ります。
date: 2026-12-24
author: Quanhex
tags:
  - プライバシー
  - 履歴書
translationKey: alex-in-colombia
translatedFrom:
  language: en
  hash: 7b52c7e1ea9233e3
draft: false
---

これまでも Alex でスペイン語の hoja de vida（履歴書）とカバーレターは作れましたが、コロンビアの応募フォームの入力はご自分でするしかありませんでした。こうしたフォームは、米国のフォームより多くのことを尋ねます。書類の種類と番号（tipo と número de documento）、barrio（地区）、municipio（市）、departamento（県）、さらに多くの場合、EPS（健康保険機関）、年金基金、RH（血液型）、estrato（住居の社会経済階層）です。

今回のリリースで、これが変わります。Alex は「あなたの情報」で答えられるものを入力し、残りはあえてあなたにお返しします。ここでは、できること、Alex があなたに任せるものとその理由、そしてご協力のお願いをご紹介します。

## コロンビアでの応募でできること

**コロンビアを住んでいる国にした「あなたの情報」。** 設定、または初回セットアップで、住んでいる国としてコロンビアを選べます。すると Alex は、コロンビアの番号に見えない電話番号があればお知らせし、barrio、市、departamento、郵便番号を含む住所を尋ねます。

**Alex は求人がコロンビアのものだと判断します。** Alex は「Bogotá」「Medellín」「Bucaramanga, Santander」など、求人票の勤務地から求人の国を判断します。「CO」は米国コロラド州の略号でもあるため、「Bogotá, CO」はコロンビア、「Denver, CO」は米国と判断します。カルタヘナやアルメニアのように、ほかの国にもある地名がいくつかあります。横に何も書かれていなければ、Alex は推測しません。

**コロンビアの書き方どおりの住所。** 「Carrera 7 # 71-21, Apto 502」は、入力したとおりに「Dirección」に入ります。「Barrio」は「あなたの情報」から入力され、「Municipio」には市が、「Departamento」には部屋番号ではなく、Antioquia のような departamento が入ります。

**ほかに Alex が入力するもの。** 「入力を任せる」を選ぶと、Alex は名（nombres）、姓（apellidos）、メールアドレス、携帯電話番号（celular）、希望給与を入力します。現在または直近の給与を尋ねる欄はご自分で答えてください。Alex がそこに希望給与を入れることは決してありません。確認画面では、それぞれの答えの横にその出どころが表示されます。

**hoja de vida（履歴書）。** コロンビアの求人向けに書き出す履歴書は、設定で用紙サイズを選んでいない限り、[Unicode のロケールデータでコロンビアの用紙とされている](https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-core/supplemental/measurementData.json)レターサイズを使います。写真についての助言は分かれています。[El Colombiano](https://www.elcolombiano.com/empleos/contenidos/como-debe-hacer-una-hoja-de-vida-efectiva-para-encontrar-empleo-FO28405770) は、必ずしも必要ではないが付けてもよいとし、[Portafolio](https://www.portafolio.co/economia/empleo/este-es-el-secreto-de-una-buena-hoja-de-vida-627721) が引用するヘッドハンターは、付けないよう勧めています。Alex は写真を入れず、雇用主が求める場合はご自分で追加するよう確認画面でお知らせします。公的機関の仕事で求められる Formato Único de Hoja de Vida（統一履歴書様式）には、Alex は記入しません。

## Alex があなたに任せるもの、その理由

- **ID 番号と銀行口座情報：** cédula de ciudadanía または de extranjería（国民または外国人の身分証）、tarjeta de identidad（未成年者の身分証）、PPT（一時保護許可証）、NIT または RUT（納税者番号）、パスポート、libreta militar（兵役手帳）、運転免許証の番号、身分証の発行地と発行日、銀行口座。
- **あなたが誰か：** 性別、国籍、民族、宗教、政治、労働組合への加入、性的指向。
- **健康と家族：** RH、障害、妊娠、生年月日と出生地、年齢、婚姻状況（estado civil）、子ども。
- **あなたの状況：** EPS、年金基金、ARL（労災保険）、caja de compensación（家族手当基金）、estrato、武力紛争の被害者かどうか、信用情報、犯罪歴、兵役。

コロンビアの法律は、これらの多くを慎重に扱っています。[2012 年法律第 1581 号](https://normograma.dian.gov.co/dian/compilacion/docs/ley_1581_2012.htm)は、民族的出自、政治、宗教、労働組合への加入、健康、性生活に関するデータをセンシティブなものとし、[2013 年政令第 1377 号](https://normograma.dian.gov.co/dian/compilacion/docs/decreto_1377_2013.htm)は、その提供をいかなることの条件にもしてはならないと定めています。[2021 年法律第 2114 号](https://normograma.mintic.gov.co/mintic/compilacion/docs/ley_2114_2021.htm)は、採用の条件として妊娠検査を求めることと、面接で子どもを持つ予定を尋ねることを禁じています。一覧の残りは Alex 独自のルールです。

フォームがこうしたことを尋ねると、Alex はその欄を空けたままにし、フォーム上のラベルのまま、次の一覧に載せます：**「送信する前に、次の項目はご自分で入力してください」**。その答えは、ブラウザーのウィンドウでご自分で入力します。

Alex は、公的な ID 番号、支払い情報、生年月日を決して保存しないように作られています。cédula のチェックディジットについては情報源が見つからず、10 桁の数字は電話番号のように見えるため、Alex は名称で見分けます。「CC 1.023.456.789」は決して保存されませんが、同じ数字だけでは、ほかの数字と区別がつきません。ハイフンの後にチェックディジットを付けて書かれた NIT は、名称がなくても見分けられます。

Alex が保存する情報はあなたのコンピューターの中にとどまり、システムが対応していれば暗号化されたデータベースに入ります。AI モデルには連絡先や住所の代わりにプレースホルダーが渡されます。しくみは[プライバシー・バイ・デザインのページ](/privacy-by-design)で説明しています。

## Alex は今も応募を送信しません

**Alex が応募を送信することは決してありません。** Alex は最後のボタン（「Enviar hoja de vida」や「Postularme」など）の手前で止まり、何を入力したかを示し、あなたに残された項目を一覧にします。準備ができたら、ご自分で送信ボタンを押してください。ブラウザーエージェントも任意です。Alex が書いた書類を使って、手作業で応募することもできます。

## コロンビアの方による確認は、まだこれから

コロンビアへの対応は、上記の法律や、NIT のチェックディジットについての税務当局 DIAN のルールなど、公開されている情報源をもとに作りました。それぞれ、私たちが読んだ日付とともに Alex のコードに記録しています。コロンビアに住んでこうしたフォームを入力している方には、まだ誰にもラベルを確認していただけていません。

そのため、住んでいる国がコロンビアの場合、「あなたの情報」に注意書きと **問題を報告** のリンクが表示されます。リンクを押すと、私たち宛てのメッセージが入った状態でお使いのメールアプリが開きます。Alex 自体は何も送信しません。欄のラベルを添えた一行のメールでも助かります。

## 今後の予定

Alex は同じリリースで、[スペイン](/blog/alex-in-spain)、[メキシコ](/blog/alex-in-mexico)、[アルゼンチン](/blog/alex-in-argentina)、[チリ](/blog/alex-in-chile)、[ペルー](/blog/alex-in-peru)の求人応募にも対応しました。[赤道ギニア](/blog/alex-in-equatorial-guinea)にはすでに対応しています。バージョン2.2.0からは、エルサルバドル、ホンジュラス、ニカラグア、パナマ、パラグアイ、ベネズエラでも使えます。

## まとめ

Alex は、コロンビアの応募フォームに、名前、メールアドレス、携帯電話番号、希望給与、そして barrio、municipio、departamento を含む住所を入力するようになりました。cédula、NIT、EPS、RH、estrato などの個人的な答えはあなたの手元に残り、Alex が送信ボタンを押すことは決してありません。

次のコロンビアでの応募に向けて [Alex をダウンロード](/download)してください。Alex があなたの情報をどのようにコンピューター内にとどめるかは、[プライバシー・バイ・デザインのページ](/privacy-by-design)でご覧いただけます。

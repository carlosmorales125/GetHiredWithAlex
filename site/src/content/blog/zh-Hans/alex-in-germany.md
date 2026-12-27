---
title: Alex 现已支持德国的求职申请
description: Alex 现在能用德语或英语填写德国求职表格：Vorname、Name、街道和门牌号分开填。Steuer-ID、IBAN 和 Anrede 由你自己填写。
date: 2026-12-19
author: Quanhex
tags:
  - 隐私
  - 简历
translationKey: alex-in-germany
translatedFrom:
  language: en
  hash: 26ff01445b4225fc
draft: false
---

Alex 早就能用德语写你的简历（Lebenslauf）和求职信（Anschreiben），但填写德国的求职申请表是另一回事。德国的表格把你的姓名分成“Vorname”和只写着“Name”的一栏，后者指姓。街道和门牌号常常分成两栏来问，有时合成一栏。而且很多表格会问美国表格从不会问的事：你的 Anrede（Herr 还是 Frau）、出生日期、国籍、Familienstand、Konfession 和 Steuer-ID。

这个版本改变了这一点。Alex 现在会用你的信息填写能填的内容，并有意把其余的交还给你。下面说明哪些能用、Alex 把什么留给你以及原因，还有你可以怎样帮忙。

## 德国求职申请中能用的功能

**你的信息，以德国为居住国。** 在设置中，或在首次设置时，你可以选择德国作为居住国。之后 Alex 会检查电话号码，并在号码看起来不像德国号码时提醒你。德国地址为街道、门牌号、五位数的邮政编码（PLZ）和城市各设了单独的栏位。

**Alex 知道职位何时在德国。** 添加职位时，Alex 会根据招聘信息中的工作地点（如“Berlin”或“München”）和网站（如以 `.de` 结尾的地址）判断它所在的国家。

**德语和英语的表单标签。** Alex 能识别德国表格中的德语和英语栏位，例如“Vorname”“PLZ”或“Gehaltsvorstellung”（期望薪资）。

**你的姓名。** “Vorname”一栏填入你的名。紧挨着“Vorname”、只写着“Name”的一栏填入你的姓，“Vollständiger Name”一栏则两者都填。

**街道和门牌号。** 当表格有“Straße”和“Hausnummer”时，每栏各填自己的部分（“Musterstraße”和“12a”）。当两者合用一栏，如“Straße und Hausnummer”，Alex 先写街道，再写门牌号。

**Alex 填写的内容。** 当你选择“帮我填写”时，Alex 会填写“你的信息”中有明确答案的栏位：你的姓名、电子邮件、电话号码、你期望的薪资，以及带 PLZ 和城市的地址。学术头衔（“Dr.”“Prof.”）一栏，Alex 会来问你，从不猜测。询问你当前或上一份工作薪资的栏位由你自己回答；Alex 从不把你期望的薪资填在那里。每个答案旁边，审阅页都会显示它的来源。

**为德国职位准备的简历。** 为德国职位导出的简历使用 [A4 纸，与北美以外大多数国家相同](<https://en.wikipedia.org/wiki/Letter_(paper_size)>)，除非你在设置中选了其他纸张尺寸。StepStone 指出，[照片并非必需](https://www.stepstone.de/magazin/artikel/bewerbungsfoto)，但在德国仍然是常规而非例外，并且[填写出生日期是自愿的](https://www.stepstone.de/magazin/artikel/persoenliche-daten-lebenslauf)。因此审阅页会为德国加一条提示：如果当地雇主期望看到照片或出生日期，请自己添加。Alex 从不保存你的出生日期，两者都会留空。

## Alex 留给你的内容及原因

德国表格上的一些问题问的是你是谁，而不是你能做什么。Alex 不会替你回答：

- **证件号码和银行信息：** 你的 Steuer-ID、社会保险号（Sozialversicherungsnummer）、身份证和护照号码、驾照号码，以及 IBAN 或其他银行信息。
- **你是谁：** 你的 Anrede（Herr、Frau、divers）、性别、国籍、居留许可，以及宗教或 Konfession，包括 Kirchensteuer。
- **家庭：** 你的 Familienstand、子女，以及关于亲属的问题。
- **你的健康和出生：** 重度残疾（Schwerbehinderung）、健康状况、出生日期、年龄、出生地，以及一些表格要求的照片。
- **其他人：** 你的紧急联系人。这些是别人的信息，所以 Alex 从不用你的信息去填。

[联邦反歧视局的求职者指南](https://www.antidiskriminierungsstelle.gov.de/SharedDocs/downloads/DE/publikationen/Leitfaeden/leitfaden_fair_in_den_job.pdf?__blob=publicationFile&v=3)指出，求职者仍然会被问到年龄、婚姻状况、国籍、宗教、重度残疾、子女和怀孕情况。然而，[《一般平等待遇法》（AGG）](https://dejure.org/gesetze/AGG/1.html)旨在防止因族裔出身、性别、宗教或世界观、残疾、年龄和性取向身份而受到不利对待，[GDPR 第 9 条](https://dsgvo-gesetz.de/art-9-dsgvo/)也把健康、宗教、族裔出身和工会会员身份等数据列为特殊类别。

当表格问到其中任何一项时，Alex 会把该栏留空，并列在**“发送前，请自己填写以下内容”**下，使用表格自己的标签，如 Anrede 或 Steuer-ID。你要在点击发送按钮之前，自己在浏览器窗口中填写这些答案。

为什么不保存一次、每次都填？因为这些恰恰是你最不希望泄露的信息，也是最容易在你没留意时填错的信息：

- **证件号码、银行信息和出生日期从不保存。** Alex 的设计就是绝不保存政府证件号码、支付信息或出生日期，对德国也不例外。Alex 凭校验位识别 Steuer-ID、社会保险号和 IBAN，还会识别紧挨着名称的身份证或护照号码，并且从不保存。在电话栏里写得像电话号码的号码，会被当作电话号码。Alex 从不保存的内容，不可能从 Alex 的数据中泄露，Alex 也从不替你填写它们。
- **敏感问题的答案同样从不保存。** 当 Alex 认出某个问题问的是你的国籍、Familienstand、Konfession 或其他此类内容时，从不保存你的答案，也从不请 AI 模型起草答案。
- **美国的平等机会答案只留在美国表格上。** 如果你保存了美国自愿自我认同问题的答案，Alex 只会在它判定位于美国的职位表格上使用。德国表格中关于你的性别或族裔出身的问题，始终由你自己回答。

Alex 保存的信息留在你的电脑上，在系统支持时存放于加密的数据库中。AI 模型看到的是 `{{phone.primary}}` 之类的占位符，而不是你的联系方式和地址，真实内容由 Alex 在你的电脑上填入。[隐私设计页面](/privacy-by-design)说明了这是如何实现的。

## Alex 仍然从不发送你的申请

这个版本没有改变最重要的规则：**Alex 从不提交申请。** Alex 会在最后一个按钮（如“Absenden”）之前停下，向你展示它填了什么、每个答案来自哪里，并列出你还需要自己填写的内容。你在浏览器窗口中检查一切，准备好后自己点击按钮。

浏览器代理也是可选的：如果你更愿意手动填写德国表格，Alex 仍会为你写好量身定制的简历和求职信。

## 尚未经德国当地人检查

我们根据公开资料搭建了对德国的支持：AGG、GDPR、联邦反歧视局的指南和示范申请表、汉堡的数据保护机构、StepStone 和 Indeed，以及对 Steuer-ID 和社会保险号的说明。每个资料来源都连同我们查阅的日期记录在 Alex 的代码中。关于护照号码的格式，我们没有找到可靠的资料。德语和英语标签还没有经过住在德国、常填这类表格的人检查。

因此，当德国是你的居住国时，“你的信息”会显示一条提示：“这些适用于德国的信息，还没有当地居民检查过。”旁边是**报告问题**链接。它会打开你自己的邮件应用，并附上一封写给我们的邮件；Alex 自己不会发送任何内容。

如果你住在德国，发现有不对的地方，请告诉我们。一封只有一行、附上栏位标签的邮件就很有帮助。

## 接下来

同一个版本里还有[奥地利](/blog/alex-in-austria)、[瑞士](/blog/alex-in-switzerland)、[列支敦士登](/blog/alex-in-liechtenstein)、[卢森堡](/blog/alex-in-luxembourg)和[比利时](/blog/alex-in-belgium)，每个国家各有一篇文章，所以 Alex 现在支持这六个国家的求职申请。从 Alex 2.3.0 起，也支持法国、摩纳哥、加拿大、海地、科特迪瓦和塞内加尔，此后又有更多法语国家陆续加入。

## 简而言之

Alex 现在能用德语或英语填写德国的求职申请表：你的姓名（Vorname 和 Name）、电子邮件、电话号码、你期望的薪资，以及街道、门牌号、PLZ 和城市。Alex 把你的 Anrede、证件号码、银行信息、国籍、Familienstand、Konfession、健康状况、照片、紧急联系人和出生日期留给你，从不保存你的证件号码、银行信息或出生日期。Alex 仍然从不点击发送按钮。

[下载 Alex](/download)，用在你下一次的德国求职申请上，并在[隐私设计页面](/privacy-by-design)了解 Alex 如何把你的信息保存在你的电脑上。

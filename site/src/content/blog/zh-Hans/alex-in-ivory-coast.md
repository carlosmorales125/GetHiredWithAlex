---
title: Alex 现已支持科特迪瓦的求职申请
description: Alex 现在能用法语或英语填写科特迪瓦的求职表格，包括 quartier 和城市。你的 CNI、CNPS 号码和其他个人信息留在你自己手里。
date: 2026-12-26
author: Quanhex
tags:
  - 隐私
  - 简历
translationKey: alex-in-ivory-coast
translatedFrom:
  language: en
  hash: 37c4ebe3609b6ad1
draft: false
---

Alex 早就能用法语为你写 CV（简历）和 lettre de motivation（求职信），但科特迪瓦的申请表以前还得你自己填。这些表格会问你的 nom（姓）和 prénoms（所有的名）、ville（城市）、commune（市镇）和 quartier（街区）、pièce d'identité（身份证件）号码，而且常常还问你的 situation matrimoniale（婚姻状况）。

这次更新改变了这一点。Alex 会填写你的信息能够回答的内容，其余的有意交还给你。下面介绍哪些功能可用、Alex 把哪些留给你以及原因，还有你可以怎样帮忙。

## 在科特迪瓦求职时能用的功能

**你的信息：以科特迪瓦为居住国家。** 在设置中，或在首次设置时，你可以把科特迪瓦选为你居住的国家。之后，Alex 会询问你的地址，包括街道、quartier 和城市。

**Alex 能认出职位是否在科特迪瓦。** Alex 会根据招聘信息中的工作地点（例如“Abidjan”“Bouaké”或“Cocody”）和网址以 `.ci` 结尾的网站，判断职位所在的国家。单独的“CI”绝不足以判断，因为它也是 continuous integration（软件开发中的持续集成）的缩写。“Touba”也是塞内加尔的一座城镇，所以 Alex 不会去猜。

**你的 prénoms，一个不少。** “Prénoms”填你保存的每一个名，“Nom et prénoms”填你的全名，姓在前。“Nom de jeune fille”（婚前姓）和“Nom d'usage”（日常使用的姓名），Alex 会问你，绝不会用你保存的姓名去填。

**ville 和 quartier 会填写，commune 会问你。** 在阿比让，commune 是城市的一部分，例如 Cocody 或 Yopougon。“你的信息”不保存它，所以 Alex 会问你，而不是在那里写上“Abidjan”。“Lieu de résidence”（居住地）、département（省）、村庄和 boîte postale（邮政信箱），Alex 也会问你。

**填的是你期望的薪资，不是你现在的薪资。** “Prétentions salariales”填“你的信息”中的期望薪资。“Salaire actuel”（目前薪资），Alex 一律会问你；单独的“Salaire”也一样，因为在我们读过的一份表格上，它指的是你现在的收入。如果表格要的是月薪，而你保存的是年薪，Alex 会问你。

**Alex 还会填写哪些内容。** 选择“帮我填写”后，Alex 会填写你的电子邮箱和电话。固定电话、第二个电话或工作电话，Alex 会问你。在核对页面上，每个答案旁边都会显示它的来源。

**你的简历。** 为科特迪瓦职位导出的简历使用 [A4 纸](https://en.wikipedia.org/wiki/ISO_216)，除非你在设置中选择了纸张大小。关于照片，求职网站的说法不一：[一家说非常普遍](https://africarrieres.com/cote-divoire/fr/guide/pratique/rediger-cv)，[另一家说并非必需](https://simoon-cv.com/blog/cv-simple-ivoirien-guide-complet-2026)。两家都列出了年龄或出生日期。照片、年龄和出生日期，Alex 都不会加入，核对页面会提醒你，如果雇主期望看到，请自己补上。

## Alex 留给你的内容及原因

- **证件号码和银行信息：** 你的 CNI（国民身份证）、NNI（国民身份号码）、CNPS（社会保险）和 CMU（全民医保）号码，compte contribuable（纳税人号码），护照和驾照号码，以及 RIB（银行账户信息）或移动支付（mobile money）账户。
- **你是谁：** 性别、国籍、ethnie（族裔）、宗教、政治、工会会员身份、社会出身和性取向。
- **健康与家庭：** 残疾、健康状况或 HIV 感染状况、怀孕、出生日期和出生地、年龄、situation matrimoniale（婚姻状况）、子女和你父母的姓名。
- **你的处境：** casier judiciaire（犯罪记录）、居留或工作许可，以及兵役。

在这方面，科特迪瓦法律站在你这一边。劳动法典[（第 4 条）](https://loidici.biz/2018/08/26/dispositions-preliminaires-2015/)规定，任何雇主在决定录用谁时，都不得考虑性别、年龄、民族血统、种族、宗教、政治观点、社会出身、工会会员身份、HIV 感染状况或残疾。2026 年 8 月，就业部提醒雇主，[职位不能只留给某一国籍的人](https://fr.allafrica.com/stories/202608130542.html)。[2013 年的数据保护法](https://www.afapdp.org/wp-content/uploads/2018/05/Cote-Ivoire-LOI-SUR-LA-PROTECTION-DES-DONNEES-A-CARACTERE-PERSONNEL.pdf)还把你的信仰、健康和任何犯罪记录列为敏感数据。清单中的其余内容是 Alex 自己的规则。

当表格问到这些内容时，Alex 会把该栏留空，并以表格上的原始标签列入 **“发送前，请自己填写以下内容”**。这些答案由你在浏览器窗口中自己输入。

Alex 的设计就是绝不保存政府证件号码、支付信息或出生日期。Alex 保存的信息都留在你的电脑上，在系统支持时存放在加密的数据库中。AI 模型看到的是占位符，而不是你的联系方式和地址。[隐私设计页面](/privacy-by-design)介绍了具体的做法。

## Alex 仍然从不替你发送申请

**Alex 绝不会提交申请。** Alex 会在最后一个按钮（例如“Envoyer ma candidature”）之前停下，向你展示填写了什么，并列出留给你的内容。准备好后，由你自己点击发送按钮。浏览器代理同样是可选的：你可以用 Alex 写好的文件自己手动申请。

## 尚未经科特迪瓦当地人核对

我们根据公开资料构建了对科特迪瓦的支持，例如上面的法律和阿比让一所学校的申请表。每个来源都连同我们阅读的日期记录在 Alex 的代码中。关于 CNPS 或 CMU 号码的格式，我们没有找到任何来源；关于 CNI 和 NNI，只找到一个私人来源。目前还没有住在科特迪瓦、真正填写这些表格的人核对过这些标签。

因此，当科特迪瓦是你居住的国家时，“你的信息”中会显示一条提示，并附有 **报告问题** 链接。该链接会用你自己的邮件应用打开一封写给我们的邮件；Alex 本身不发送任何内容。一封只写一行、附上栏位标签的邮件就很有帮助。

## 接下来

这次更新还新增了对[法国](/blog/alex-in-france)、[摩纳哥](/blog/alex-in-monaco)、[加拿大](/blog/alex-in-canada)、[海地](/blog/alex-in-haiti)和[塞内加尔](/blog/alex-in-senegal)的支持，每个国家都有单独的文章。接下来是其他法语国家。

## 简而言之

Alex 现在会在科特迪瓦的求职表格中填写你的 nom、prénoms、电子邮箱、电话、期望薪资，以及包含 quartier 和城市的地址。commune 和目前薪资，Alex 会问你。CNI、CNPS 号码、situation matrimoniale 和其他个人答案都留在你自己手里，而且 Alex 绝不会点击发送按钮。

[下载 Alex](/download)，在你下一次申请科特迪瓦的职位时试用，并在[隐私设计页面](/privacy-by-design)了解 Alex 如何把你的信息留在你的电脑上。

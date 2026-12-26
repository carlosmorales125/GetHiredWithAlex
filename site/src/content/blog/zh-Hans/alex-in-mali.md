---
title: Alex 现已支持马里的求职申请
description: Alex 现在能用法语或英语填写马里的求职表格，包括 quartier 和 région。你的 NINA、INPS 号码和其他个人信息留在你自己手里。
date: 2026-12-26
author: Quanhex
tags:
  - 隐私
  - 简历
translationKey: alex-in-mali
translatedFrom:
  language: en
  hash: 999c8b3e2289b175
draft: false
---

Alex 早就能用法语为你写 CV（简历）和 lettre de motivation（求职信），但马里的申请表以前还得你自己填。这些表格可能会问你的 nom（姓）和 prénoms（所有的名）、quartier（街区）、cercle（省）和 région（大区）、NINA（国民身份号码），而且常常还问你的 situation matrimoniale（婚姻状况）或国籍。

这次更新改变了这一点。Alex 会填写你的信息能够回答的内容，其余的有意交还给你。下面介绍哪些功能可用、Alex 把哪些留给你以及原因，还有你可以怎样帮忙。

## 在马里求职时能用的功能

**你的信息：以马里为居住国家。** 在设置中，或在首次设置时，你可以把马里选为你居住的国家。之后，Alex 会按当地的写法询问你的地址：街道和 porte（门牌号）、quartier、城市，以及[十九个 région 或巴马科](https://fr.wikipedia.org/wiki/R%C3%A9gions_du_Mali)中的一个。Alex 不会问邮政编码，因为[马里的地址不使用邮政编码](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/mliEn.pdf)。

**Alex 能认出职位是否在马里。** Alex 会根据招聘信息中的工作地点（例如“Bamako”“Sikasso”或“Ségou”），判断职位所在的国家。有些名称是重复的：“ML”也是机器学习的缩写，“Kita”也是日本大阪的一个区，“San”也是旧金山（San Francisco）的开头。遇到这些情况，Alex 会看工作地点的其余部分，如果没有别的线索，就不会去猜。网址以 `.ml` 结尾也不足以说明问题，因为许多其他国家的网站也在用它。只有政府的 `.gouv.ml` 才算数。

**quartier、ville 和 région，各归其位。** cercle、arrondissement（区）和 commune（市镇）介于你的 quartier 和 région 之间。“你的信息”不保存它们，所以 Alex 会问你，而不是填入地址的其他部分。单独成栏的“Porte”和 boîte postale（邮政信箱），Alex 也会问你。

**你的 prénoms，一个不少。** “Prénoms”填你保存的每一个名，“Nom et prénoms”填你的全名，姓在前。“Nom de jeune fille”（婚前姓），Alex 会问你，绝不会用你平时用的姓名去填。

**填的是你期望的薪资，不是你现在的薪资。** “Prétentions salariales”填“你的信息”中的期望薪资。“Salaire actuel”（目前薪资）和“Dernier salaire”（上一份薪资），Alex 一律会问你；单独的“Salaire”也一样，因为它可能指你现在的收入。如果表格要的是月薪，而你保存的是年薪，Alex 会问你。

**Alex 还会填写哪些内容。** 选择“帮我填写”后，Alex 会填写你的电子邮箱和电话。固定电话、第二个电话或工作电话的栏位，不会填入你的手机号码。在核对页面上，每个答案旁边都会显示它的来源。

**你的简历。** 为马里职位导出的简历使用 [A4 纸](https://en.wikipedia.org/wiki/ISO_216)，除非你在设置中选择了纸张大小。[一家求职网站](https://africarrieres.com/mali/fr/guide/pratique/rediger-cv)说，雇主期望看到照片，以及你的年龄或出生日期。这些 Alex 都不会加入，核对页面会提醒你，如果雇主期望看到，请自己补上。

## Alex 留给你的内容及原因

- **证件号码和银行信息：** 你的 NINA（国民身份号码）、INPS（社会保障机构）和 AMO（强制医疗保险）号码、NIF（税号）、护照和驾照号码，以及 RIB（银行账户信息）或移动支付（mobile money）账户。
- **你是谁：** 性别、国籍、ethnie（族裔）、宗教、政治、工会会员身份、社会出身和性取向。
- **健康与家庭：** 残疾、健康状况或 HIV 感染状况、怀孕、出生日期和出生地、年龄、situation matrimoniale（婚姻状况）、子女、你父母的姓名，以及“personne à contacter”（联系人）。
- **你的处境：** casier judiciaire（犯罪记录证明）、居留或工作许可，以及兵役。

在这方面，马里法律站在你这一边。[2017 年修订的劳动法典](https://sgg-mali.ml/JO/2017/mali-jo-2017-27.pdf)禁止因种族、肤色、性别、宗教、政治观点、民族血统、社会出身、残疾或 HIV 而歧视。[2013 年的数据保护法](https://clinregs.niaid.nih.gov/sites/default/files/documents/mali/Mali-DPL_GoogleTranslation.pdf)（此处链接的是非官方英文译本）把你的信仰、健康和任何刑事追诉列为敏感数据。清单中的其余内容是 Alex 自己的规则。

当表格问到这些内容时，Alex 会把该栏留空，并以表格上的原始标签列入 **“发送前，请自己填写以下内容”**。这些答案由你在浏览器窗口中自己输入。

Alex 的设计就是绝不保存政府证件号码、支付信息或出生日期。你的 NINA 透露的信息比看上去要多：[它包含你的国籍、性别、出生年份和出生地](https://faolex.fao.org/docs/pdf/Mli176233.pdf)。

Alex 保存的信息都留在你的电脑上，在系统支持时存放在加密的数据库中。AI 模型看到的是占位符，而不是你的联系方式和地址。[隐私设计页面](/privacy-by-design)介绍了具体的做法。

## Alex 仍然从不替你发送申请

**Alex 绝不会提交申请。** Alex 会在最后一个按钮（例如“Envoyer ma candidature”）之前停下，向你展示填写了什么，并列出留给你的内容。准备好后，由你自己点击发送按钮。浏览器代理同样是可选的：你可以用 Alex 写好的文件自己手动申请。

## 尚未经马里当地人核对

我们根据公开资料构建了对马里的支持，例如上面的法律和万国邮政联盟的地址指南。每个来源都连同我们阅读的日期记录在 Alex 的代码中。我们没有找到能在网上读到的马里求职申请表，也没有找到关于 INPS 或 AMO 号码格式的来源。目前还没有住在马里、真正填写这些表格的人核对过这些标签。

因此，当马里是你居住的国家时，“你的信息”中会显示一条提示，并附有 **报告问题** 链接。该链接会用你自己的邮件应用打开一封写给我们的邮件；Alex 本身不发送任何内容。一封只写一行、附上栏位标签的邮件就很有帮助。

## 接下来

这次更新还新增了对[喀麦隆](/blog/alex-in-cameroon)、[加蓬](/blog/alex-in-gabon)、[刚果民主共和国](/blog/alex-in-dr-congo)、[刚果共和国](/blog/alex-in-republic-of-the-congo)和[布基纳法索](/blog/alex-in-burkina-faso)的支持。Alex 此前已经支持[科特迪瓦](/blog/alex-in-ivory-coast)和[塞内加尔](/blog/alex-in-senegal)，接下来是其他法语国家。

## 简而言之

Alex 现在会在马里的求职表格中填写你的 nom、prénoms、电子邮箱、电话、期望薪资，以及包含 quartier 和 région 的地址。cercle、commune 和目前薪资，Alex 会问你。NINA、INPS 号码、situation matrimoniale 和其他个人答案都留在你自己手里，而且 Alex 绝不会点击发送按钮。

[下载 Alex](/download)，在你下一次申请马里的职位时试用，并在[隐私设计页面](/privacy-by-design)了解 Alex 如何把你的信息留在你的电脑上。

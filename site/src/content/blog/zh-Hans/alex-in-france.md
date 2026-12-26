---
title: Alex 现已支持法国的求职申请
description: Alex 现在能填写法国的求职表格，门牌号写在街道前面。你的社会保障号码、RQTH 和其他个人答案留在你自己手里。
date: 2026-12-26
author: Quanhex
tags:
  - 隐私
  - 简历
translationKey: alex-in-france
translatedFrom:
  language: en
  hash: aea883afb84303c9
draft: false
---

Alex 早就能用法语为你写 CV（简历）和 lettre de motivation（求职信），但法国的申请表以前还得你自己填。这些表格除了“nom”（姓）还会问“nom de naissance”（出生时的姓名），除了你期望的薪资还会问你现在的薪资，有时离录用还早得很，就要你填社会保障号码。

这次更新改变了这一点。Alex 会填写你的信息能够回答的内容，其余的有意交还给你。下面介绍哪些功能可用、Alex 把哪些留给你以及原因，还有你可以怎样帮忙。

## 在法国求职时能用的功能

**你的信息：以法国为居住国家。** 在设置中，或在首次设置时，你可以把法国选为你居住的国家。之后，当某个电话号码看起来不像法国号码时，Alex 会告诉你，并会询问你的地址，包括邮政编码和城镇。

**Alex 能认出职位是否在法国。** Alex 会根据招聘信息中的工作地点（例如“Lyon”“Nantes”或“Paris, France”）和网址以 `.fr` 结尾的网站，判断职位所在的国家。“Paris, TX”仍然是在美国。单独的“Saint-Denis”既是巴黎附近的一座城镇，也是留尼汪的首府，所以 Alex 不会去猜。

**你的地址，按法国表格的问法填写。** “Adresse”中门牌号写在街道前面，例如“12 bis rue de Rivoli”。把两者分开的表格，“Numéro”和“Voie”各填各的，“Complément d'adresse”填你的楼栋或公寓。“Code postal”“Ville”和“Pays”也会填写。“你的信息”不保存法国地址的 département（省）、région（大区）或 arrondissement（区），所以这些 Alex 会问你。

**正确的姓名填入正确的栏位。** “Nom”填你的姓，“Prénom”填你的名，“Nom et prénom”按这个顺序两者都填。“Nom de naissance”（出生时的姓名）和“Nom d'usage”（日常使用的姓名）[可能是两个不同的姓名](https://www.service-public.gouv.fr/particuliers/vosdroits/F868)，所以 Alex 会问你，而不是把同一个姓名填两次。

**填的是你期望的薪资，不是你现在的薪资。** “Prétentions salariales”填“你的信息”中的期望薪资。“Salaire actuel”（目前薪资），Alex 一律会问你。单独的“Salaire”两种意思都可能，同样会问你；你保存的是年薪而表格要月薪时，也会问你。

**Alex 还会填写哪些内容。** 选择“帮我填写”后，Alex 还会填写你的电子邮箱和手机号码。固定电话或工作电话，Alex 会问你。在核对页面上，每个答案旁边都会显示它的来源。

**你的简历。** 为法国职位导出的简历使用 [A4 纸](https://en.wikipedia.org/wiki/ISO_216)，除非你在设置中选择了纸张大小。政府的简历指南说[照片是可选的](https://www.service-public.gouv.fr/particuliers/vosdroits/F33336?lang=fr)，所以核对页面会提醒你，法国有些简历带有照片。Alex 不会添加照片。

## Alex 留给你的内容及原因

- **证件号码和银行信息：** 你的 numéro de sécurité sociale（社会保障号码，NIR）和 carte Vitale（医保卡），身份证、护照、titre de séjour（居留证）和驾照的号码，numéro fiscal（税号），France Travail（公共就业机构）号码，以及 RIB（银行账户信息）或 IBAN。
- **你是谁：** civilité（称谓）、性别、国籍、出身、宗教、政治、工会会员身份和性取向。
- **健康与家庭：** RQTH（残障劳动者身份的官方认定）或其他残疾、身高和体重、怀孕、出生日期和出生地、年龄、situation familiale（家庭状况）和子女。
- **你的处境：** 你的 titre de séjour、住房是自有还是租住、RSA（最低收入补助）等社会福利、mutuelle（补充医疗保险）、犯罪记录，以及 Journée défense et citoyenneté（国防与公民日）。

在这方面，法国法律站在你这一边。[Code du travail（劳动法典）第 L1132-1 条](https://code.travail.gouv.fr/code-du-travail/l1132-1)规定，不得因出身、性别、年龄、家庭状况、健康、残疾、宗教、政治、居住地或开户银行等理由拒绝任何求职者。[第 L1221-6 条](https://code.travail.gouv.fr/code-du-travail/l1221-6)规定，雇主询问的内容必须与职位有直接且必要的联系。数据保护机构 CNIL 还[列出了招聘者不得询问的内容](https://cnil.fr/fr/cnil-direct/question/recrutement-quelles-informations-peut-me-demander)：你的社会保障号码、家庭、健康、住房是自有还是租住，等等。

清单中的其余内容是 Alex 自己的规则。例如，RQTH 可能对你有帮助，但要不要提由你决定，所以 Alex 绝不会替你做这个决定。

当表格问到这些内容时，Alex 会把该栏留空，并以表格上的原始标签列入 **“发送前，请自己填写以下内容”**。这些答案由你在浏览器窗口中自己输入。

Alex 的设计就是绝不保存政府证件号码、支付信息或出生日期。Alex 保存的信息都留在你的电脑上，在系统支持时存放在加密的数据库中。AI 模型看到的是占位符，而不是你的联系方式和地址。[隐私设计页面](/privacy-by-design)介绍了具体的做法。

## Alex 仍然从不替你发送申请

**Alex 绝不会提交申请。** Alex 会在最后一个按钮（例如“Postuler”“Envoyer”或“Déposer ma candidature”）之前停下，向你展示填写了什么，并列出留给你的内容。“Postuler en un clic”这类一键申请按钮也留给你。准备好后，由你自己点击发送按钮。浏览器代理同样是可选的：你可以用 Alex 写好的文件自己手动申请。

## 尚未经法国当地人核对

我们根据公开资料构建了对法国的支持，例如上面的法律、CNIL 的页面和邮政联盟的地址指南。每个来源都连同我们阅读的日期记录在 Alex 的代码中。目前还没有住在法国、真正填写这些表格的人核对过这些标签。

Alex 目前还没有对瓜德罗普、马提尼克、法属圭亚那、留尼汪和马约特的单独支持。Alex 能读那里的法语表格，也会把同样的个人问题留给你，但对那里的地址和电话号码了解较少。

因此，当法国是你居住的国家时，“你的信息”中会显示一条提示，并附有 **报告问题** 链接。该链接会用你自己的邮件应用打开一封写给我们的邮件；Alex 本身不发送任何内容。一封只写一行、附上栏位标签的邮件就很有帮助。

## 接下来

这次更新还新增了对[摩纳哥](/blog/alex-in-monaco)、[加拿大](/blog/alex-in-canada)、[海地](/blog/alex-in-haiti)、[科特迪瓦](/blog/alex-in-ivory-coast)和[塞内加尔](/blog/alex-in-senegal)的支持。Alex 此前已经能读[瑞士](/blog/alex-in-switzerland)、[比利时](/blog/alex-in-belgium)和[卢森堡](/blog/alex-in-luxembourg)的法语表格。接下来是其他法语国家。

## 简而言之

Alex 现在会在法国的求职表格中填写你的姓名、电子邮箱、手机号码、地址和期望薪资。nom de naissance、département 和目前薪资，Alex 会问你。社会保障号码、RQTH 和其他个人答案都留在你自己手里，而且 Alex 绝不会点击发送按钮。

[下载 Alex](/download)，在你下一次申请法国的职位时试用，并在[隐私设计页面](/privacy-by-design)了解 Alex 如何把你的信息留在你的电脑上。

---
title: Alex 现已支持巴拿马的求职申请
description: Alex 现在能用西班牙语或英语填写巴拿马的求职表格，包括 provincia 和 barriada。你的 cédula、RUC 和其他个人信息留在你自己手里。
date: 2026-12-25
author: Quanhex
tags:
  - 隐私
  - 简历
translationKey: alex-in-panama
translatedFrom:
  language: en
  hash: 5f3d5d091496aed5
draft: false
---

Alex 早就能用西班牙语为你写 hoja de vida（简历）和求职信，但巴拿马的 solicitud de empleo（求职申请表）以前还得你自己填。这些表格会问你的 cédula（身份证）和 seguro social（社会保障号码）、包含 provincia（省）、distrito（县）和 corregimiento（distrito 之下的小行政区）的地址，而且常常还问你的受抚养人和 historial policivo（警方记录）。

这次更新改变了这一点。Alex 会填写你的信息能够回答的内容，其余的有意交还给你。下面介绍哪些功能可用、Alex 把哪些留给你以及原因，还有你可以怎样帮忙。

## 在巴拿马求职时能用的功能

**你的信息：以巴拿马为居住国家。** 在设置中，或在首次设置时，你可以把巴拿马选为你居住的国家。之后，如果某个电话号码看起来不像巴拿马号码，Alex 会提醒你，并会询问你的地址，包括 barriada（住宅区）、城市和 provincia 或 comarca（原住民族地区）。

**Alex 能认出职位是否在巴拿马。** Alex 会根据招聘信息中的工作地点（例如“Ciudad de Panamá”“David, Chiriquí”或“Panama City, Panama”）和网址以 `.pa` 结尾的网站，判断职位所在的国家。“Panama City, FL”在佛罗里达州，单独的“Panama City”则两者都有可能，所以 Alex 不会去猜。逗号后面的“PA”只有跟在巴拿马地名之后才表示巴拿马：“Philadelphia, PA”仍然是宾夕法尼亚州。

**distrito 和 corregimiento，Alex 会问你，绝不去猜。** “Provincia o comarca”填你的 provincia，“Barriada”或“Urbanización”填你的 barriada，“Dirección residencial”填你的街道和门牌。“你的信息”不保存 distrito 或 corregimiento，所以 Alex 会问你，绝不会用你的城市或 barriada 来代替。

**填的是你期望的薪资，不是你以前的薪资。** “Salario al que aspira”填“你的信息”中的期望薪资。询问你目前或上一份薪资的栏位，例如“Salario actual”，Alex 一律会问你。

**Alex 还会填写哪些内容。** 选择“帮我填写”后，Alex 会填写你的名（nombre）、姓（apellidos）、电子邮箱和手机号码（celular）。“Teléfono residencial”（住宅电话）Alex 会问你，因为你保存的号码可能是手机号码。在核对页面上，每个答案旁边都会显示它的来源。

**你的 hoja de vida。** 为巴拿马职位导出的简历使用 [US Letter 纸](<https://en.wikipedia.org/wiki/Letter_(paper_size)>)，除非你在设置中选择了纸张大小。关于照片，各方建议不一：[Panamá América](https://www.panamaamerica.com.pa/variedades/una-hoja-de-vida-exitosa-1138374) 说要看是什么工作，而[巴拿马运河的指南](https://empleos.pancanal.com/assets/file/ebf329cc-1e59-4832-f14c-08de8e332b4a/INSTRUCTIVO_CV%202.pdf)要求不放照片。所以核对页面会提醒你，有些雇主可能希望看到照片。Alex 不会加入照片，要不要添加由你决定。

## Alex 留给你的内容及原因

- **证件号码和银行信息：** 你的 cédula 或 carné migratorio（移民证）、RUC（税号）及其 DV（校验位）、seguro social、护照和驾照号码，以及银行账户。
- **你是谁：** 性别、国籍、族裔或原住民族、宗教、政治、工会会员身份和性取向。
- **健康与家庭：** 残疾、血型、怀孕、出生日期和出生地、年龄、婚姻状况（estado civil）、子女和受抚养人，以及父母或配偶的姓名。
- **你的处境：** 犯罪记录和警方记录（historial penal y policivo）、健康证（carné de salud）和兵役。

对其中几项，巴拿马法律站在你这一边。[2005 年的 Ley 11 号法律](https://panama.justia.com/federales/leyes/11-de-2005-apr-27-2005/gdoc)禁止在工作中因种族、出生、残疾、社会阶层、性别、宗教或政治思想而歧视，也禁止招聘启事要求特定年龄。[2019 年的 Ley 81 号法律](https://www.superbancos.gob.pa/documentos/sac/leyes/ley_2019_645_3008.pdf)把族裔出身、信仰、工会会员身份、政治、健康和性生活列为敏感数据。清单中的其余内容是 Alex 自己的规则。

当表格问到这些内容时，Alex 会把该栏留空，并以表格上的原始标签列入 **“发送前，请自己填写以下内容”**。这些答案由你在浏览器窗口中自己输入。

Alex 保存的信息都留在你的电脑上，在系统支持时存放在加密的数据库中。AI 模型看到的是占位符，而不是你的联系方式和地址。[隐私设计页面](/privacy-by-design)介绍了具体的做法。

## Alex 仍然从不替你发送申请

**Alex 绝不会提交申请。** Alex 会在最后一个按钮（例如“Enviar hoja de vida”）之前停下，向你展示填写了什么，并列出留给你的内容。准备好后，由你自己点击发送按钮。浏览器代理同样是可选的：你可以用 Alex 写好的文件自己手动申请。

## 尚未经巴拿马当地人核对

我们根据公开资料构建了对巴拿马的支持，例如上面提到的法律、司法机关的[求职申请表](https://www.organojudicial.gob.pa/uploads/blogs.dir/1/2025/07/406/banco-de-datos-aprobado-2024.pdf)，以及税务机关[对 cédula 和 RUC 的说明](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/panama-tin.pdf)。每个来源都连同我们阅读的日期记录在 Alex 的代码中。有些内容我们没能确认，例如 seguro social 号码的写法。目前还没有住在巴拿马、真正填写这些表格的人核对过这些标签。

因此，当巴拿马是你居住的国家时，“你的信息”中会显示一条提示，并附有 **报告问题** 链接。该链接会用你自己的邮件应用打开一封写给我们的邮件；Alex 本身不发送任何内容。一封只写一行、附上栏位标签的邮件就很有帮助。

## 接下来

这次更新还新增了对[萨尔瓦多](/blog/alex-in-el-salvador)、[洪都拉斯](/blog/alex-in-honduras)、[尼加拉瓜](/blog/alex-in-nicaragua)、[巴拉圭](/blog/alex-in-paraguay)和[委内瑞拉](/blog/alex-in-venezuela)的支持，每个国家都有单独的文章。Alex 此前已经支持[西班牙](/blog/alex-in-spain)、[墨西哥](/blog/alex-in-mexico)、[阿根廷](/blog/alex-in-argentina)、[智利](/blog/alex-in-chile)、[哥伦比亚](/blog/alex-in-colombia)、[秘鲁](/blog/alex-in-peru)、[厄瓜多尔](/blog/alex-in-ecuador)、[乌拉圭](/blog/alex-in-uruguay)、[危地马拉](/blog/alex-in-guatemala)、[哥斯达黎加](/blog/alex-in-costa-rica)、[玻利维亚](/blog/alex-in-bolivia)和[多米尼加共和国](/blog/alex-in-dominican-republic)的求职申请。

## 简而言之

Alex 现在会在巴拿马的求职表格中填写你的姓名、电子邮箱、手机号码、期望薪资，以及包含 provincia 和 barriada 的地址。distrito、corregimiento 和目前的薪资，Alex 会问你。cédula、RUC、seguro social、historial policivo 和其他个人答案都留在你自己手里，而且 Alex 绝不会点击发送按钮。

为你在巴拿马的下一份申请[下载 Alex](/download)，并在[隐私设计页面](/privacy-by-design)了解 Alex 如何把你的信息留在你的电脑上。

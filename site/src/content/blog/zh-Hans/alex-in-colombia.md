---
title: Alex 现已支持哥伦比亚的求职申请
description: Alex 现在能用西班牙语或英语填写哥伦比亚的求职表格，包括 barrio、municipio 和 departamento。你的 cédula、EPS 和其他个人信息留在你自己手里。
date: 2026-12-24
author: Quanhex
tags:
  - 隐私
  - 简历
translationKey: alex-in-colombia
translatedFrom:
  language: en
  hash: 7b52c7e1ea9233e3
draft: false
---

Alex 早就能用西班牙语为你写 hoja de vida（简历）和求职信，但哥伦比亚的申请表以前还得你自己填。这些表格比美国表格问得更多：证件类型和号码（tipo 和 número de documento）、街区（barrio）、市镇（municipio）和省（departamento），常常还有你的 EPS（医疗保险机构）、养老基金、RH（血型）和 estrato（住所的社会经济等级）。

这次更新改变了这一点。Alex 会填写你的信息能够回答的内容，其余的有意交还给你。下面介绍哪些功能可用、Alex 把哪些留给你以及原因，还有你可以怎样帮忙。

## 在哥伦比亚求职时能用的功能

**你的信息：以哥伦比亚为居住国家。** 在设置中，或在首次设置时，你可以把哥伦比亚选为你居住的国家。之后，如果某个电话号码看起来不像哥伦比亚号码，Alex 会提醒你，并会询问你的地址，包括 barrio、城市、departamento 和邮政编码。

**Alex 能认出职位是否在哥伦比亚。** Alex 会根据招聘信息中的工作地点判断职位所在的国家，例如“Bogotá”“Medellín”或“Bucaramanga, Santander”。“CO”也是美国科罗拉多州的代码，所以“Bogotá, CO”是哥伦比亚，“Denver, CO”是美国。有少数地名，例如卡塔赫纳或亚美尼亚，在其他国家也有：如果旁边没有其他信息，Alex 不会去猜。

**你的地址，按哥伦比亚人的写法。** “Carrera 7 # 71-21, Apto 502”会按你输入的原样填进“Dirección”。“Barrio”根据“你的信息”填写，“Municipio”填你的城市，“Departamento”填你所在的 departamento，例如 Antioquia，而不是你的公寓号。

**Alex 还会填写哪些内容。** 选择“帮我填写”后，Alex 会填写你的名（nombres）、姓（apellidos）、电子邮箱、手机号码（celular）和期望薪资。询问你目前或上一份薪资的栏位由你自己回答；Alex 绝不会把期望薪资填进去。在核对页面上，每个答案旁边都会显示它的来源。

**你的 hoja de vida。** 为哥伦比亚职位导出的简历使用 Letter 纸，这是 [Unicode 区域数据中为哥伦比亚列出的尺寸](https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-core/supplemental/measurementData.json)，除非你在设置中选择了纸张大小。关于照片，各方建议不一：[El Colombiano](https://www.elcolombiano.com/empleos/contenidos/como-debe-hacer-una-hoja-de-vida-efectiva-para-encontrar-empleo-FO28405770) 说照片并非总是必需，但可以附上；而 [Portafolio](https://www.portafolio.co/economia/empleo/este-es-el-secreto-de-una-buena-hoja-de-vida-627721) 引述的一位猎头则说不要放。Alex 不会加入照片，核对页面会提醒你：如果雇主希望看到，请自己添加。公共部门职位要求的 Formato Único de Hoja de Vida（统一简历表），Alex 不会填写。

## Alex 留给你的内容及原因

- **证件号码和银行信息：** 你的 cédula de ciudadanía 或 de extranjería（公民或外国人身份证）、tarjeta de identidad（未成年人身份证）、PPT（临时保护许可）、NIT 或 RUT（税号）、护照、libreta militar（兵役证）和驾照的号码，证件的签发地点和日期，以及你的银行账户。
- **你是谁：** 性别、国籍、族裔、宗教、政治、工会会员身份和性取向。
- **健康与家庭：** RH、残疾、怀孕、出生日期和出生地、年龄、婚姻状况（estado civil）和子女。
- **你的处境：** EPS、养老基金、ARL（工伤保险）和 caja de compensación（家庭补贴基金）、estrato、是否是武装冲突的受害者、信用报告、犯罪记录和兵役。

哥伦比亚法律对其中许多信息都很谨慎。[2012 年第 1581 号法律](https://normograma.dian.gov.co/dian/compilacion/docs/ley_1581_2012.htm)把有关族裔、政治、宗教、工会会员身份、健康和性生活的数据列为敏感数据，[2013 年第 1377 号法令](https://normograma.dian.gov.co/dian/compilacion/docs/decreto_1377_2013.htm)规定，不得把提供这些数据作为任何事情的条件。[2021 年第 2114 号法律](https://normograma.mintic.gov.co/mintic/compilacion/docs/ley_2114_2021.htm)禁止把验孕作为录用条件，也禁止在面试中询问生育计划。清单中的其余内容是 Alex 自己的规则。

当表格问到这些内容时，Alex 会把该栏留空，并以表格上的原始标签列入 **“发送前，请自己填写以下内容”**。这些答案由你在浏览器窗口中自己输入。

Alex 的设计就是绝不保存政府证件号码、支付信息或出生日期。我们没有找到任何说明 cédula 带有校验位的来源，而它的十位数字看起来像电话号码，所以 Alex 靠名称来识别它：“CC 1.023.456.789”绝不会被保存，而同样的数字单独出现时，看起来就和其他数字一样。在连字符后写有校验位的 NIT，即使没有名称，Alex 也能识别。

Alex 保存的信息都留在你的电脑上，在系统支持时存放在加密的数据库中；AI 模型看到的是占位符，而不是你的联系方式和地址。[隐私设计页面](/privacy-by-design)介绍了具体的做法。

## Alex 仍然从不替你发送申请

**Alex 绝不会提交申请。** Alex 会在最后一个按钮（例如“Enviar hoja de vida”或“Postularme”）之前停下，向你展示填写了什么，并列出留给你的内容。准备好后，由你自己点击发送按钮。浏览器代理同样是可选的：你可以用 Alex 写好的文件自己手动申请。

## 尚未经哥伦比亚当地人核对

我们根据公开资料构建了对哥伦比亚的支持，例如上面提到的法律，以及税务机关 DIAN 关于 NIT 校验位的规则。每个来源都连同我们阅读的日期记录在 Alex 的代码中。目前还没有住在哥伦比亚、真正填写这些表格的人核对过这些标签。

因此，当哥伦比亚是你居住的国家时，“你的信息”中会显示一条提示，并附有 **报告问题** 链接。该链接会用你自己的邮件应用打开一封写给我们的邮件；Alex 本身不发送任何内容。一封只写一行、附上栏位标签的邮件就很有帮助。

## 接下来

在同一版本中，Alex 现在也支持[西班牙](/blog/alex-in-spain)、[墨西哥](/blog/alex-in-mexico)、[阿根廷](/blog/alex-in-argentina)、[智利](/blog/alex-in-chile)和[秘鲁](/blog/alex-in-peru)的求职申请；[赤道几内亚](/blog/alex-in-equatorial-guinea)此前已经支持。从2.2.0版起，Alex也适用于萨尔瓦多、洪都拉斯、尼加拉瓜、巴拿马、巴拉圭和委内瑞拉。

## 简而言之

Alex 现在会在哥伦比亚的求职表格中填写你的姓名、电子邮箱、手机号码、期望薪资，以及包含 barrio、municipio 和 departamento 的地址。cédula、NIT、EPS、RH、estrato 和其他个人答案都留在你自己手里，而且 Alex 绝不会点击发送按钮。

为你在哥伦比亚的下一份申请[下载 Alex](/download)，并在[隐私设计页面](/privacy-by-design)了解 Alex 如何把你的信息留在你的电脑上。

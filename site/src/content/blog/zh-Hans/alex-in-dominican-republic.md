---
title: Alex 现已支持多米尼加共和国的求职申请
description: Alex 现在能用西班牙语或英语填写多米尼加共和国的求职表格，包括 sector 和 provincia。你的 cédula、NSS 和其他个人信息留在你自己手里。
date: 2026-12-25
author: Quanhex
tags:
  - 隐私
  - 简历
translationKey: alex-in-dominican-republic
translatedFrom:
  language: en
  hash: d207350bc54dbe63
draft: false
---

Alex 早就能用西班牙语为你写 currículum（简历）和求职信，但多米尼加共和国的申请表以前还得你自己填。这些表格会问你的 cédula（身份证号码）、sector（街区）和 provincia（省），而且常常还问你的 ARS（医疗保险机构）、AFP（养老基金）和 papel de buena conducta（无犯罪记录证明）。

这次更新改变了这一点。Alex 会填写你的信息能够回答的内容，其余的有意交还给你。下面介绍哪些功能可用、Alex 把哪些留给你以及原因，还有你可以怎样帮忙。

## 在多米尼加共和国求职时能用的功能

**你的信息：以多米尼加共和国为居住国家。** 在设置中，或在首次设置时，你可以把多米尼加共和国选为你居住的国家。之后，Alex 会询问你的地址，包括 sector、邮政编码、城市和 provincia。以 809、829 或 849 开头的电话号码，前面有没有 1 都能填写。

**Alex 能认出职位是否在多米尼加共和国。** Alex 会根据招聘信息中的工作地点（例如“Santo Domingo”“Punta Cana”或“Santiago de los Caballeros”）和网址以 `.do` 结尾的网站，判断职位所在的国家。单独的“Santiago”“San Cristóbal”和“La Romana”是好几个国家都有的地名，所以 Alex 不会去猜。

**sector 和 provincia，各归其位。** “Calle y número”填你的街道和门牌号，“Sector”填你的 sector，“Provincia”填你的 provincia。询问公司所属行业（也叫 sector）的问题与你的地址无关，Alex 不会把它当作地址。“你的信息”不保存 municipio（市镇），所以 Alex 会问你。

**填的是你期望的薪资，不是你目前的薪资。** “Aspiración salarial”填“你的信息”中的期望薪资。“Sueldo actual”（目前薪资），Alex 一律会问你。

**Alex 还会填写哪些内容。** 选择“帮我填写”后，Alex 会填写你的名（nombres）、姓（apellidos）、电子邮箱和电话号码（teléfono）。在核对页面上，每个答案旁边都会显示它的来源。

**你的 currículum。** 为多米尼加共和国职位导出的简历使用 [A4 纸](https://en.wikipedia.org/wiki/ISO_216)，除非你在设置中选择了纸张大小；在那里点一下就能选 Letter。至于当地雇主是否希望看到照片或出生日期，我们没有找到可靠的来源，所以核对页面不会添加提示，Alex 两样都不会加入。

## Alex 留给你的内容及原因

- **证件号码和银行信息：** 你的 cédula de identidad y electoral、RNC（税号）、NSS（社会保障号码）、护照号码和驾照号码，以及银行账户。
- **你是谁：** 性别、国籍、族裔、宗教、政治、工会会员身份和性取向。
- **健康与家庭：** 残疾、血型、怀孕、出生日期和出生地、年龄、婚姻状况（estado civil）和子女。
- **你的处境：** ARS 和 AFP、信用记录、犯罪记录和 papel de buena conducta，以及兵役。

在这方面，多米尼加共和国法律站在你这一边。[《劳动法典》](https://transparencia.mt.gob.do/images/docs/publicaciones/codigo-de-trabajo.pdf)禁止因性别、年龄、种族、肤色、民族血统、社会出身、政治观点、工会活动或宗教信仰而歧视。[第 172-13 号法律](https://drlawyer.com/espanol/leyes/ley-172-13-sobre-proteccion-de-datos-de-caracter-personal/)规定，不得强迫任何人提供敏感数据，例如政治、信仰、工会会员身份或健康。此外，[劳动部的一项决议](https://mt.gob.do/transparencia/wp-content/uploads/sites/2/2025/05/RESOLUCION_SOBRE_DISCRIMINACION_ASUNTO_DE_CREDITO_2015.pdf)认定，为决定录用谁而查询求职者的信用记录属于歧视。清单中的其余内容是 Alex 自己的规则。

当表格问到这些内容时，Alex 会把该栏留空，并以表格上的原始标签列入 **“发送前，请自己填写以下内容”**。这些答案由你在浏览器窗口中自己输入。

Alex 的设计就是绝不保存政府证件号码、支付信息或出生日期。带连字符的 cédula，例如 001-1234567-8，无论出现在哪里，Alex 都能识别。连续的十一位数字也可能是电话号码，所以没有连字符时，Alex 靠名称来识别 cédula。

Alex 保存的信息都留在你的电脑上，在系统支持时存放在加密的数据库中。AI 模型看到的是占位符，而不是你的联系方式和地址。[隐私设计页面](/privacy-by-design)介绍了具体的做法。

## Alex 仍然从不替你发送申请

**Alex 绝不会提交申请。** Alex 会在最后一个按钮（例如“Aplicar”或“Enviar solicitud”）之前停下，向你展示填写了什么，并列出留给你的内容。准备好后，由你自己点击发送按钮。浏览器代理同样是可选的：你可以用 Alex 写好的文件自己手动申请。

## 尚未经多米尼加共和国当地人核对

我们根据公开资料构建了这项支持，例如上面提到的法律，以及多米尼加共和国一所大学的求职申请表。每个来源都连同我们阅读的日期记录在 Alex 的代码中。关于 cédula 的校验位，我们没有找到官方文本，而且一个被广泛使用的开源库列出了数百个通不过这项校验的真实 cédula，所以对带连字符的 cédula，Alex 不依赖校验位。目前还没有住在多米尼加共和国、真正填写这些表格的人核对过这些标签。

因此，当多米尼加共和国是你居住的国家时，“你的信息”中会显示一条提示，并附有 **报告问题** 链接。该链接会用你自己的邮件应用打开一封写给我们的邮件；Alex 本身不发送任何内容。一封只写一行、附上栏位标签的邮件就很有帮助。

## 接下来

这次更新还新增了对[厄瓜多尔](/blog/alex-in-ecuador)、[乌拉圭](/blog/alex-in-uruguay)、[危地马拉](/blog/alex-in-guatemala)、[哥斯达黎加](/blog/alex-in-costa-rica)和[玻利维亚](/blog/alex-in-bolivia)的支持，每个国家都有单独的文章。Alex 此前已经支持[西班牙](/blog/alex-in-spain)、[墨西哥](/blog/alex-in-mexico)、[阿根廷](/blog/alex-in-argentina)、[智利](/blog/alex-in-chile)、[哥伦比亚](/blog/alex-in-colombia)和[秘鲁](/blog/alex-in-peru)的求职申请。从2.2.0版起，Alex也适用于萨尔瓦多、洪都拉斯、尼加拉瓜、巴拿马、巴拉圭和委内瑞拉。

## 简而言之

Alex 现在会在多米尼加共和国的求职表格中填写你的姓名、电子邮箱、电话号码、期望薪资，以及包含 sector 和 provincia 的地址。municipio 和目前的薪资，Alex 会问你。cédula、NSS、ARS、AFP 和其他个人答案都留在你自己手里，而且 Alex 绝不会点击发送按钮。

为你在多米尼加共和国的下一份申请[下载 Alex](/download)，并在[隐私设计页面](/privacy-by-design)了解 Alex 如何把你的信息留在你的电脑上。

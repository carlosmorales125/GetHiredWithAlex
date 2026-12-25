---
title: Alex 现已支持乌拉圭的求职申请
description: Alex 现在能用西班牙语或英语填写乌拉圭的求职表格，包括 departamento 和 apto。你的 cédula、credencial 和健康信息留在你自己手里。
date: 2026-12-25
author: Quanhex
tags:
  - 隐私
  - 简历
translationKey: alex-in-uruguay
translatedFrom:
  language: en
  hash: fa0316695f2f36f9
draft: false
---

Alex 早就能用西班牙语为你写 currículum（简历）和求职信，但乌拉圭的申请表以前还得你自己填。这些表格可能会问你的 cédula（身份证号码）和 credencial cívica（选民证），包含门牌号、apto.（公寓号）和 departamento（省）的地址，以及你的 mutualista（所属的医疗机构）或 carné de salud（健康证）。

这次更新改变了这一点。Alex 会填写你的信息能够回答的内容，其余的有意交还给你。下面介绍哪些功能可用、Alex 把哪些留给你以及原因，还有你可以怎样帮忙。

## 在乌拉圭求职时能用的功能

**你的信息：以乌拉圭为居住国家。** 在设置中，或在首次设置时，你可以把乌拉圭选为你居住的国家。之后，如果某个电话号码看起来不像乌拉圭号码，Alex 会提醒你，并会询问你的地址，包括门牌号、barrio（街区）、城市、departamento 和邮政编码。

**Alex 能认出职位是否在乌拉圭。** Alex 会根据招聘信息中的工作地点（例如“Montevideo”“Punta del Este”或“Salto, Uruguay”）和网址以 `.uy` 结尾的网站，判断职位所在的国家。有好几个 departamento 与其他地方同名。单独的“Florida”可能是美国的州，“San José”可能是哥斯达黎加的首都，所以 Alex 不会去猜。

**departamento 就是省。** 在阿根廷和智利，表格上的“Departamento”指公寓。在乌拉圭，它指你居住的省，例如 Canelones 或 Maldonado，Alex 就按这个意思填写。你的公寓号填在“Apto.”中。

**地址的每个部分各归其位。** “Calle”填你的街道，“Número de puerta”填你的门牌号，“Barrio”填你的 barrio，“Localidad”填你所在的城市或城镇。

**填的是你期望的薪资，不是你以前的薪资。** “Pretensión salarial”填“你的信息”中的期望薪资。询问你目前或上一份薪资的栏位，例如“Sueldo actual”，绝不会用它来填。

**Alex 还会填写哪些内容。** 选择“帮我填写”后，Alex 会填写你的名（nombres）、姓（apellidos）、电子邮箱和手机号码（celular）。在核对页面上，每个答案旁边都会显示它的来源。

**你的 currículum。** 为乌拉圭职位导出的简历使用 A4 纸，除非你在设置中选择了纸张大小。[政府网站上的一份简历范例](https://www.gub.uy/node/338)写有出生日期，并说近照可有可无。Alex 两样都不会加入，核对页面会提醒你：如果雇主希望看到，请自己添加。

## Alex 留给你的内容及原因

- **证件号码和银行信息：** 你的 cédula de identidad、credencial cívica、RUT（税号）、护照号码和驾照号码，以及银行账户。
- **你是谁：** 性别、国籍、族裔、宗教、政治、工会会员身份和性取向。
- **健康与家庭：** 残疾、怀孕、你的 mutualista 或其他医疗机构、carné de salud、出生日期和出生地、年龄、婚姻状况（estado civil）和子女。
- **你的处境：** BPS（社会保障）和 AFAP（养老基金）信息、犯罪记录、兵役，以及你是否曾是暴力犯罪的受害者。

对其中许多问题，乌拉圭法律站在你这一边。[第 16.045 号法律](https://www.impo.com.uy/bases/leyes/16045-1989)禁止工作中的性别歧视，包括在招聘启事、选拔和录用中。[第 18.868 号法律](https://www.impo.com.uy/bases/leyes/18868-2011)规定，雇主不得为了选拔或录用你而要求怀孕检测，或要求你声明自己没有怀孕。此外，[第 18.331 号法律](https://www.impo.com.uy/bases/leyes/18331-2008)规定，不得强迫任何人提供敏感数据，其中包括健康、族裔、宗教、政治和工会会员身份。

有些问题的存在有正当理由。[第 19.691 号法律](https://www.impo.com.uy/bases/leyes/19691-2018)要求拥有 25 名及以上长期员工的私营雇主雇用残疾人，所以表格可能会问到残疾。是否回答由你决定，所以 Alex 也把这个问题留给你。[carné de salud](https://www.gub.uy/tramites/carne-salud) 也是如此，这是证明你身体状况适合工作的体检证明：你的证明是否有效，Alex 不会作答。

当表格问到这些内容时，Alex 会把该栏留空，并以表格上的原始标签列入 **“发送前，请自己填写以下内容”**。这些答案由你在浏览器窗口中自己输入。

## Alex 如何识别 cédula

Alex 的设计就是绝不保存政府证件号码、支付信息或出生日期。乌拉圭的 cédula 以连字符后的一位校验位结尾，例如 1.234.567-2。这样写时，即使没有名称，Alex 也能识别，并且绝不会保存。

连在一起写的八位数字就不同了：乌拉圭的固定电话号码也是八位。只有旁边有内容表明它是 cédula，例如“C.I.”或“Cédula de identidad”，才会被当作 cédula。credencial cívica 由三个字母和一个号码组成，Alex 同样靠名称来识别。

Alex 保存的信息都留在你的电脑上，在系统支持时存放在加密的数据库中。AI 模型看到的是占位符，而不是你的联系方式和地址。[隐私设计页面](/privacy-by-design)介绍了具体的做法。

## Alex 仍然从不替你发送申请

**Alex 绝不会提交申请。** Alex 会在最后一个按钮（例如“Postular”或“Enviar postulación”）之前停下，向你展示填写了什么，并列出留给你的内容。准备好后，由你自己点击发送按钮。浏览器代理同样是可选的：你可以用 Alex 写好的文件自己手动申请。

## 尚未经乌拉圭当地人核对

我们根据公开资料构建了对乌拉圭的支持，例如上面提到的法律，以及政府自己的简历范例。每个来源都连同我们阅读的日期记录在 Alex 的代码中。有一项法令说 cédula 带有校验位，但没有完整说明如何计算，所以 Alex 采用了一个开源库中的规则。目前还没有住在乌拉圭、真正填写这些表格的人核对过这些标签。

因此，当乌拉圭是你居住的国家时，“你的信息”中会显示一条提示，并附有 **报告问题** 链接。该链接会用你自己的邮件应用打开一封写给我们的邮件；Alex 本身不发送任何内容。一封只写一行、附上栏位标签的邮件就很有帮助。

## 接下来

这次更新还新增了对[厄瓜多尔](/blog/alex-in-ecuador)、[危地马拉](/blog/alex-in-guatemala)、[哥斯达黎加](/blog/alex-in-costa-rica)、[玻利维亚](/blog/alex-in-bolivia)和[多米尼加共和国](/blog/alex-in-dominican-republic)的支持，每个国家都有单独的文章。Alex 此前已经支持[西班牙](/blog/alex-in-spain)、[墨西哥](/blog/alex-in-mexico)、[阿根廷](/blog/alex-in-argentina)、[智利](/blog/alex-in-chile)、[哥伦比亚](/blog/alex-in-colombia)和[秘鲁](/blog/alex-in-peru)的求职申请。从2.2.0版起，Alex也适用于萨尔瓦多、洪都拉斯、尼加拉瓜、巴拿马、巴拉圭和委内瑞拉。

## 简而言之

Alex 现在会在乌拉圭的求职表格中填写你的姓名、电子邮箱、手机号码、期望薪资，以及包含 apto. 和 departamento 的地址。cédula、credencial cívica、所属的医疗机构和其他个人答案都留在你自己手里，而且 Alex 绝不会点击发送按钮。

为你在乌拉圭的下一份申请[下载 Alex](/download)，并在[隐私设计页面](/privacy-by-design)了解 Alex 如何把你的信息留在你的电脑上。

---
title: Alex 现已支持秘鲁的求职申请
description: Alex 现在能用西班牙语或英语填写秘鲁的求职表格，包括 distrito 和 departamento。你的 DNI、RUC 和其他个人信息留在你自己手里。
date: 2026-12-24
author: Quanhex
tags:
  - 隐私
  - 简历
translationKey: alex-in-peru
translatedFrom:
  language: en
  hash: 6112538c23e757a1
draft: false
---

Alex 早就能用西班牙语为你写 currículum（简历）和求职信，但秘鲁的申请表以前还得你自己填。这些表格会问你的 DNI（身份证号码）、分成三级的地址（distrito、provincia 和 departamento，即区、省和大区）、你的养老金制度，而且常常在期望薪资旁边还问你上一份薪资。

这次更新改变了这一点。Alex 会填写你的信息能够回答的内容，其余的有意交还给你。下面介绍哪些功能可用、Alex 把哪些留给你以及原因，还有你可以怎样帮忙。

## 在秘鲁求职时能用的功能

**你的信息：以秘鲁为居住国家。** 在设置中，或在首次设置时，你可以把秘鲁选为你居住的国家。之后，如果某个电话号码看起来不像秘鲁号码，Alex 会提醒你，并会询问你的地址，包括 distrito、城市、departamento 和邮政编码。

**Alex 能认出职位是否在秘鲁。** Alex 会根据招聘信息中的工作地点（例如“Lima”“Arequipa”或“Trujillo, Perú”）和网址以 `.pe` 结尾的网站，判断职位所在的国家。“Lima, Ohio”仍然是美国。单独的“Trujillo”是好几个国家都有的地名，所以 Alex 不会去猜。

**Distrito 和 departamento，绝不会弄混。** “Dirección”填你的街道和门牌号，“Distrito”填你的 distrito，“Departamento”填你的 departamento。“你的信息”不保存 provincia，所以 Alex 会问你，而不是把 departamento 填进去。如果你还没有保存 distrito，Alex 也会问你，绝不会根据街道来推断。

**填的是你期望的薪资，不是你以前的薪资。** “Pretensión salarial”填“你的信息”中的期望薪资。询问你目前或上一份薪资的栏位，例如“Última remuneración”，Alex 一律会问你。

**Alex 还会填写哪些内容。** 选择“帮我填写”后，Alex 会填写你的名（nombres）、姓（apellidos）、电子邮箱和手机号码（celular）。在核对页面上，每个答案旁边都会显示它的来源。

**你的 currículum。** 为秘鲁职位导出的简历使用 [A4 纸](<https://en.wikipedia.org/wiki/Letter_(paper_size)>)，除非你在设置中选择了纸张大小。至于秘鲁的雇主是否希望看到照片或出生日期，我们没有找到可靠的来源，所以核对页面不会添加提示，Alex 两样都不会加入。

## Alex 留给你的内容及原因

- **证件号码和银行信息：** 你的 DNI、carné de extranjería（外国人身份证）、RUC（税号）、护照号码和驾照（brevete）号码、养老金代码（CUSPP），以及银行账户或 CCI（银行间账户代码）。
- **你是谁：** 性别、国籍、族裔、宗教、政治、工会会员身份和性取向。
- **健康与家庭：** 残疾或 CONADIS 卡（残疾人证）、血型、怀孕、出生日期和出生地、年龄、婚姻状况（estado civil）和子女。
- **你的处境：** 养老金制度（AFP 或 ONP）、信用报告、警方记录和犯罪记录，以及兵役。

在这方面，秘鲁法律站在你这一边。[第 26772 号法律](https://faolex.fao.org/docs/pdf/per201903.pdf)规定，招聘信息不得包含因种族、性别、宗教、观点、出身、经济状况、政治、婚姻状况或年龄等原因而构成歧视的要求。据 [El Peruano](https://elperuano.pe/noticia/310203-buscas-empleo-conoce-que-preguntas-pueden-vulnerar-tus-derechos-en-una-entrevista-laboral) 报道，劳动监察部门建议，面试官不应询问你的子女、婚姻状况、出身、宗教、年龄或残疾情况。此外，[第 29733 号法律](https://faolex.fao.org/docs/pdf/per170923.pdf)把你的收入与健康、出身和信仰一起列为敏感数据。清单中的其余内容是 Alex 自己的规则。

当表格问到这些内容时，Alex 会把该栏留空，并以表格上的原始标签列入 **“发送前，请自己填写以下内容”**。这些答案由你在浏览器窗口中自己输入。

Alex 的设计就是绝不保存政府证件号码、支付信息或出生日期。DNI 的八位数字看起来和许多其他号码一样，所以 Alex 靠名称来识别它：“DNI 45678912”绝不会被保存，而同样的数字单独出现时，看起来就和其他数字一样。个人的 RUC 中包含 DNI，即使没有名称，Alex 也能通过校验位识别。

Alex 保存的信息都留在你的电脑上，在系统支持时存放在加密的数据库中；AI 模型看到的是占位符，而不是你的联系方式和地址。[隐私设计页面](/privacy-by-design)介绍了具体的做法。

## Alex 仍然从不替你发送申请

**Alex 绝不会提交申请。** Alex 会在最后一个按钮（例如“Postular”或“Enviar”）之前停下，向你展示填写了什么，并列出留给你的内容。准备好后，由你自己点击发送按钮。浏览器代理同样是可选的：你可以用 Alex 写好的文件自己手动申请。

## 尚未经秘鲁当地人核对

我们根据公开资料构建了对秘鲁的支持，例如上面提到的法律，以及税务机关的证件类型列表。每个来源都连同我们阅读的日期记录在 Alex 的代码中。关于 RUC 的校验位，我们没有找到官方文本，所以 Alex 采用了一个被广泛使用的开源库中的规则。目前还没有住在秘鲁、真正填写这些表格的人核对过这些标签。

因此，当秘鲁是你居住的国家时，“你的信息”中会显示一条提示，并附有 **报告问题** 链接。该链接会用你自己的邮件应用打开一封写给我们的邮件；Alex 本身不发送任何内容。一封只写一行、附上栏位标签的邮件就很有帮助。

## 接下来

在同一版本中，Alex 现在也支持[西班牙](/blog/alex-in-spain)、[墨西哥](/blog/alex-in-mexico)、[阿根廷](/blog/alex-in-argentina)、[智利](/blog/alex-in-chile)和[哥伦比亚](/blog/alex-in-colombia)的求职申请；[赤道几内亚](/blog/alex-in-equatorial-guinea)此前已经支持。从2.2.0版起，Alex也适用于萨尔瓦多、洪都拉斯、尼加拉瓜、巴拿马、巴拉圭和委内瑞拉。

## 简而言之

Alex 现在会在秘鲁的求职表格中填写你的姓名、电子邮箱、手机号码、期望薪资，以及包含 distrito 和 departamento 的地址。provincia 和上一份薪资，Alex 会问你。DNI、RUC、养老金信息和其他个人答案都留在你自己手里，而且 Alex 绝不会点击发送按钮。

为你在秘鲁的下一份申请[下载 Alex](/download)，并在[隐私设计页面](/privacy-by-design)了解 Alex 如何把你的信息留在你的电脑上。

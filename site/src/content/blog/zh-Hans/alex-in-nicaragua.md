---
title: Alex 现已支持尼加拉瓜的求职申请
description: Alex 现在能用西班牙语或英语填写尼加拉瓜的求职表格，包括 municipio 和 departamento。你的 cédula 和其他个人信息留在你自己手里。
date: 2026-12-25
author: Quanhex
tags:
  - 隐私
  - 简历
translationKey: alex-in-nicaragua
translatedFrom:
  language: en
  hash: eb70f8badb1a306a
draft: false
---

Alex 早就能用西班牙语为你写 currículum（简历）和求职信，但尼加拉瓜的 solicitud de empleo（求职申请表）以前还得你自己填。这些表格会问你的 cédula（身份证）和 INSS（社会保障）号码、从某个地标说起并带有 barrio（街区）、municipio（市镇）和 departamento（省）的地址，而且常常还问你的家庭信息和 récord de policía（警方出具的无犯罪记录证明）。

这次更新改变了这一点。Alex 会填写你的信息能够回答的内容，其余的有意交还给你。下面介绍哪些功能可用、Alex 把哪些留给你以及原因，还有你可以怎样帮忙。

## 在尼加拉瓜求职时能用的功能

**你的信息：以尼加拉瓜为居住国家。** 在设置中，或在首次设置时，你可以把尼加拉瓜选为你居住的国家。之后，如果某个电话号码看起来不像尼加拉瓜号码，Alex 会提醒你，并会询问你的地址，包括 barrio、城市、departamento 和邮政编码。

**Alex 能认出职位是否在尼加拉瓜。** Alex 会根据招聘信息中的工作地点（例如“Managua”“Estelí”或“León, Nicaragua”）和网址以 `.ni` 结尾的网站，判断职位所在的国家。有些地名是共用的：单独的“León”和“Granada”也是西班牙的城市，所以 Alex 不会去猜。“Belfast, NI”在北爱尔兰，不在尼加拉瓜。

**你的地址，按你平时的说法。** 从地标说起的指路方式，例如“De la iglesia 1c al este, 1/2c al norte”，会原样保留你输入的内容，并填入“Dirección”“Dirección exacta”和“Dirección domiciliar”。“Municipio”填你的城市，“Departamento”填你的 departamento，“Barrio”填你的 barrio。

**Alex 会问你、而不是去猜的内容。** “你的信息”不保存马那瓜的 distrito（区）或固定电话，所以“Distrito”和“Teléfono convencional”，Alex 会问你。“Dirección según cédula”（身份证上的地址）也一样，因为那可能不是你现在住的地方。

**填的是你期望的薪资，不是你以前的薪资。** “Pretensión salarial”填“你的信息”中的期望薪资。询问你目前或上一份薪资的栏位，例如“Salario actual”，Alex 一律会问你。

**Alex 还会填写哪些内容。** 选择“帮我填写”后，Alex 会填写你的名（nombres）、姓（apellidos）、电子邮箱和手机号码。在核对页面上，每个答案旁边都会显示它的来源。

**你的 currículum。** 为尼加拉瓜职位导出的简历使用 [US Letter 纸](<https://en.wikipedia.org/wiki/Letter_(paper_size)>)，除非你在设置中选择了纸张大小。关于尼加拉瓜的雇主有哪些期望，我们没有找到通用的指南。我们读到的唯一一份官方格式，即 [UNAN-Managua 用于医学专科的格式](https://www.unan.edu.ni/wp-content/uploads/metodologia_ingreso_especialidades_medicos_quirurgicas_admision-_2026.pdf)，要求填写出生日期。所以核对页面会提醒你，有些雇主可能希望看到它。Alex 不会加入它，要不要添加由你决定。

## Alex 留给你的内容及原因

- **证件号码和银行信息：** 你的 cédula、cédula de residencia（居留证）、RUC（税号）、INSS、护照和驾照号码，以及银行账户或 IBAN。
- **你是谁：** 性别、国籍、族裔、宗教、政治、工会会员身份和性取向。
- **健康与家庭：** 残疾、疾病、血型、怀孕、出生日期和出生地、年龄、婚姻状况（estado civil）、子女和受抚养人，以及父母或配偶的姓名。
- **你的处境：** 警方出具的无犯罪记录证明（récord de policía）或品行证明（certificado de conducta）、健康证明（certificado de salud）和兵役。

对其中几项，尼加拉瓜法律站在你这一边。[Ley 648 号法律](https://siteal.iiep.unesco.org/sites/default/files/sit_accion_files/ley_648.pdf)规定，招聘不得把性别作为条件，也不得为了录用而要求你做妊娠检测。[Ley 787 号法律](https://nicaragua.justia.com/nacionales/leyes/ley-de-proteccion-de-datos-personales-mar-29-2012/gdoc)把族裔出身、政治、宗教、工会会员身份、健康、性生活、犯罪记录和财务信息列为敏感数据。清单中的其余内容是 Alex 自己的规则。

当表格问到这些内容时，Alex 会把该栏留空，并以表格上的原始标签列入 **“发送前，请自己填写以下内容”**。这些答案由你在浏览器窗口中自己输入。

对 cédula 多加小心是有充分理由的：[依照法律](https://nicaragua.justia.com/nacionales/leyes/ley-de-identificacion-ciudadana-mar-5-1993/gdoc)，它的号码含有你出生的 municipio 和你的出生日期。

Alex 保存的信息都留在你的电脑上，在系统支持时存放在加密的数据库中。AI 模型看到的是占位符，而不是你的联系方式和地址。[隐私设计页面](/privacy-by-design)介绍了具体的做法。

## Alex 仍然从不替你发送申请

**Alex 绝不会提交申请。** Alex 会在最后一个按钮（例如“Enviar solicitud”）之前停下，向你展示填写了什么，并列出留给你的内容。准备好后，由你自己点击发送按钮。浏览器代理同样是可选的：你可以用 Alex 写好的文件自己手动申请。

## 尚未经尼加拉瓜当地人核对

我们根据公开资料构建了对尼加拉瓜的支持，例如上面提到的法律、一所大学和卫生部的表格，以及邮政联盟的地址指南。每个来源都连同我们阅读的日期记录在 Alex 的代码中。有些内容我们没能确认，例如 INSS 号码的写法。目前还没有住在尼加拉瓜、真正填写这些表格的人核对过这些标签。

因此，当尼加拉瓜是你居住的国家时，“你的信息”中会显示一条提示，并附有 **报告问题** 链接。该链接会用你自己的邮件应用打开一封写给我们的邮件；Alex 本身不发送任何内容。一封只写一行、附上栏位标签的邮件就很有帮助。

## 接下来

这次更新还新增了对[萨尔瓦多](/blog/alex-in-el-salvador)、[洪都拉斯](/blog/alex-in-honduras)、[巴拿马](/blog/alex-in-panama)、[巴拉圭](/blog/alex-in-paraguay)和[委内瑞拉](/blog/alex-in-venezuela)的支持，每个国家都有单独的文章。Alex 此前已经支持[西班牙](/blog/alex-in-spain)、[墨西哥](/blog/alex-in-mexico)、[阿根廷](/blog/alex-in-argentina)、[智利](/blog/alex-in-chile)、[哥伦比亚](/blog/alex-in-colombia)、[秘鲁](/blog/alex-in-peru)、[厄瓜多尔](/blog/alex-in-ecuador)、[乌拉圭](/blog/alex-in-uruguay)、[危地马拉](/blog/alex-in-guatemala)、[哥斯达黎加](/blog/alex-in-costa-rica)、[玻利维亚](/blog/alex-in-bolivia)和[多米尼加共和国](/blog/alex-in-dominican-republic)的求职申请。

## 简而言之

Alex 现在会在尼加拉瓜的求职表格中填写你的姓名、电子邮箱、电话号码、期望薪资，以及包含 barrio、municipio 和 departamento 的地址。distrito、固定电话和目前的薪资，Alex 会问你。cédula、RUC、INSS 号码、récord de policía 和其他个人答案都留在你自己手里，而且 Alex 绝不会点击发送按钮。

为你在尼加拉瓜的下一份申请[下载 Alex](/download)，并在[隐私设计页面](/privacy-by-design)了解 Alex 如何把你的信息留在你的电脑上。

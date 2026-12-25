---
title: Alex 现已支持危地马拉的求职申请
description: Alex 现在能用西班牙语或英语填写危地马拉的求职表格，包括 municipio 和 departamento。你的 DPI、NIT 和其他个人信息留在你自己手里。
date: 2026-12-25
author: Quanhex
tags:
  - 隐私
  - 简历
translationKey: alex-in-guatemala
translatedFrom:
  language: en
  hash: a2a48624ffdab23b
draft: false
---

Alex 早就能用西班牙语为你写 currículum（简历）和求职信，但危地马拉的 solicitud de empleo（求职申请表）以前还得你自己填。这些表格会问你的 DPI（身份证）和 NIT（税号）、包含 zona（分区）、municipio（市镇）和 departamento（省）的地址，而且常常还问警方记录、血型和你所属的 pueblo（族群）。

这次更新改变了这一点。Alex 会填写你的信息能够回答的内容，其余的有意交还给你。下面介绍哪些功能可用、Alex 把哪些留给你以及原因，还有你可以怎样帮忙。

## 在危地马拉求职时能用的功能

**你的信息：以危地马拉为居住国家。** 在设置中，或在首次设置时，你可以把危地马拉选为你居住的国家。之后，如果某个电话号码看起来不像危地马拉号码，Alex 会提醒你，并会询问你的地址，包括邮政编码、城市和 departamento。

**Alex 能认出职位是否在危地马拉。** Alex 会根据招聘信息中的工作地点（例如“Ciudad de Guatemala”“Mixco”或“Quetzaltenango”）和网址以 `.gt` 结尾的网站，判断职位所在的国家。有些地名是共用的：单独的“Santa Rosa”和“San Marcos”是好几个国家都有的地名，所以 Alex 不会去猜。“León, GT”在墨西哥，那里的 GT 是 Guanajuato 的缩写。

**municipio 和 departamento，各归其位。** “Municipio”填你的城市，“Departamento”填你的 departamento。在阿根廷或智利，同一个词可能指公寓，所以 Alex 会按职位所在的国家来理解。

**zona 保留在街道那一行。** 危地马拉的地址里带有 zona，例如“5a. avenida 10-20, zona 10”，所以 Alex 会把它留在原处，并用整行内容填写“Dirección”。如果表格另有单独的“Zona”栏，Alex 会问你，绝不会把地址的其他部分填进去。

**填的是你期望的薪资，不是你以前的薪资。** “Pretensión salarial”填“你的信息”中的期望薪资。询问你目前或上一份薪资的栏位，例如“Sueldo devengado”，Alex 一律会问你。

**Alex 还会填写哪些内容。** 选择“帮我填写”后，Alex 会填写你的名（nombres）、姓（apellidos）、电子邮箱和手机号码（celular）。如果表格把第一姓氏和第二姓氏分开来问，Alex 会问你，而不是去猜该在哪里拆分。在核对页面上，每个答案旁边都会显示它的来源。

**你的 currículum。** 为危地马拉职位导出的简历使用 [US Letter 纸](<https://en.wikipedia.org/wiki/Letter_(paper_size)>)，除非你在设置中选择了纸张大小。劳工部的就业服务机构曾把[出生日期列为](https://www.prensalibre.com/economia/herramienta-indispensable-para-encontrar-trabajo/)简历内容之一，一位招聘人员则告诉 Prensa Libre，[照片应该是正式照片](https://www.prensalibre.com/?p=17406195)。所以核对页面会提醒你，雇主可能希望看到这两样。Alex 不会加入它们，要不要添加由你决定。

## Alex 留给你的内容及原因

- **证件号码和银行信息：** 你的 DPI 及其 CUI（身份识别码）、NIT、IGSS（社会保障）和 IRTRA（劳动者休闲机构）号码、护照号码和驾照号码，以及银行账户。
- **你是谁：** 性别、国籍、pueblo 或族裔、语言社群、宗教、政治、工会会员身份和性取向。
- **健康与家庭：** 残疾、血型、既往疾病、是否吸烟或饮酒、出生日期和出生地、年龄、婚姻状况（estado civil）和子女。
- **你的处境：** 犯罪记录和警方记录（antecedentes penales y policíacos）、住房情况和与谁同住，以及兵役。

对其中大部分内容，危地马拉法律站在你这一边。[《劳动法典》（Código de Trabajo）](https://www.icnl.org/wp-content/uploads/codtrabajo.pdf)禁止在求职就业中因性别、种族、宗教、政治信念和经济状况而歧视（第 137 bis 条）。它还规定，雇主不得发布对性别、种族、族裔或婚姻状况有要求的招聘启事，除非工作确实需要并且主管部门允许（第 151 条）。清单中的其余内容是 Alex 自己的规则。

你仍然可能被问到。例如，[宪法法院自己的求职申请表](https://cc.gob.gt/wp-content/uploads/2025/01/DRH-FOR-03-Solicitud-de-Empleo-v.4.pdf)就问到求职者的族裔、血型和住房情况。怎么回答是你的选择，Alex 不会替你做决定。

当表格问到这些内容时，Alex 会把该栏留空，并以表格上的原始标签列入 **“发送前，请自己填写以下内容”**。这些答案由你在浏览器窗口中自己输入。

Alex 的设计就是绝不保存政府证件号码、支付信息或出生日期。DPI 上的 CUI [有十三位数字](https://www.renap.gob.gt/sites/default/files/boletines-publicaciones/inforenap_163_-_08042021_-_que_es_el_cui.pdf)：八位数字、一位校验位，以及代表你出生的 departamento 和 municipio 的四位数字。Alex 靠名称识别它（“DPI 1234 56789 0101”），在大多数情况下，单凭数字也能识别。NIT 和 IGSS 号码看起来和许多其他号码一样，所以 Alex 靠名称来识别它们。

Alex 保存的信息都留在你的电脑上，在系统支持时存放在加密的数据库中。AI 模型看到的是占位符，而不是你的联系方式和地址。[隐私设计页面](/privacy-by-design)介绍了具体的做法。

## Alex 仍然从不替你发送申请

**Alex 绝不会提交申请。** Alex 会在最后一个按钮（例如“Enviar solicitud”）之前停下，向你展示填写了什么，并列出留给你的内容。准备好后，由你自己点击发送按钮。浏览器代理同样是可选的：你可以用 Alex 写好的文件自己手动申请。

## 尚未经危地马拉当地人核对

我们根据公开资料构建了对危地马拉的支持，例如上面提到的法律，以及 RENAP（国家人口登记机构）的简报。每个来源都连同我们阅读的日期记录在 Alex 的代码中。关于 CUI 的校验位如何生成，我们没有找到官方文本，所以 Alex 采用了一个开源库中的规则；关于 IGSS 号码的格式，我们也没有找到来源。目前还没有住在危地马拉、真正填写这些表格的人核对过这些标签。

因此，当危地马拉是你居住的国家时，“你的信息”中会显示一条提示，并附有 **报告问题** 链接。该链接会用你自己的邮件应用打开一封写给我们的邮件；Alex 本身不发送任何内容。一封只写一行、附上栏位标签的邮件就很有帮助。

## 接下来

这次更新还新增了对[厄瓜多尔](/blog/alex-in-ecuador)、[乌拉圭](/blog/alex-in-uruguay)、[哥斯达黎加](/blog/alex-in-costa-rica)、[玻利维亚](/blog/alex-in-bolivia)和[多米尼加共和国](/blog/alex-in-dominican-republic)的支持，每个国家都有单独的文章。Alex 此前已经支持[西班牙](/blog/alex-in-spain)、[墨西哥](/blog/alex-in-mexico)、[阿根廷](/blog/alex-in-argentina)、[智利](/blog/alex-in-chile)、[哥伦比亚](/blog/alex-in-colombia)和[秘鲁](/blog/alex-in-peru)的求职申请。从2.2.0版起，Alex也适用于萨尔瓦多、洪都拉斯、尼加拉瓜、巴拿马、巴拉圭和委内瑞拉。

## 简而言之

Alex 现在会在危地马拉的求职表格中填写你的姓名、电子邮箱、手机号码、期望薪资，以及包含 municipio 和 departamento 的地址。单独的 zona 栏和上一份薪资，Alex 会问你。DPI、NIT、IGSS 号码、警方记录和其他个人答案都留在你自己手里，而且 Alex 绝不会点击发送按钮。

为你在危地马拉的下一份申请[下载 Alex](/download)，并在[隐私设计页面](/privacy-by-design)了解 Alex 如何把你的信息留在你的电脑上。

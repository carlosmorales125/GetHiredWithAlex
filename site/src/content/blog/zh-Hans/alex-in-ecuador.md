---
title: Alex 现已支持厄瓜多尔的求职申请
description: Alex 现在能用西班牙语或英语填写厄瓜多尔的求职表格，包括 provincia 和城市。你的 cédula、RUC 和其他个人信息留在你自己手里。
date: 2026-12-25
author: Quanhex
tags:
  - 隐私
  - 简历
translationKey: alex-in-ecuador
translatedFrom:
  language: en
  hash: f362569eaa7bdecf
draft: false
---

Alex 早就能用西班牙语为你写 hoja de vida（简历）和求职信，但厄瓜多尔的申请表以前还得你自己填。这些表格会问你的 cédula（身份证号码）、包含 provincia、cantón 和 parroquia（即省、县和堂区）的地址，而且常常还问有多少人靠你供养，或者你是否欠债。

这次更新改变了这一点。Alex 会填写你的信息能够回答的内容，其余的有意交还给你。下面介绍哪些功能可用、Alex 把哪些留给你以及原因，还有你可以怎样帮忙。

## 在厄瓜多尔求职时能用的功能

**你的信息：以厄瓜多尔为居住国家。** 在设置中，或在首次设置时，你可以把厄瓜多尔选为你居住的国家。之后，如果某个电话号码看起来不像厄瓜多尔号码，Alex 会提醒你，并会询问你的地址，包括 barrio（街区）、城市、provincia 和邮政编码。

**Alex 能认出职位是否在厄瓜多尔。** Alex 会根据招聘信息中的工作地点（例如“Quito”“Guayaquil”或“Cuenca, Azuay”）和网址以 `.ec` 结尾的网站，判断职位所在的国家。单独的“Cuenca”也是西班牙的一座城市，所以 Alex 不会去猜，除非网站本身就是厄瓜多尔的。

**地址的每个部分各归其位。** “Calle principal”（主街）填你的街道和门牌号，“Provincia”填你的 provincia，“Ciudad”填你的城市。“你的信息”不保存 cantón、parroquia 或相交的街道（“Calle secundaria”），所以 Alex 会把这些栏位留给你，而不是填入别的内容。“Departamento”指的是你的公寓。

**填的是你期望的薪资，不是你以前的薪资。** “Aspiración salarial”填“你的信息”中的期望薪资。询问你目前或上一份薪资的栏位，绝不会用它来填。

**Alex 还会填写哪些内容。** 选择“帮我填写”后，Alex 会填写你的名（nombres）、姓（apellidos）、电子邮箱和手机号码（celular）。“Teléfono convencional”是固定电话，所以你的手机号码不会填在那里。在核对页面上，每个答案旁边都会显示它的来源。

**你的 hoja de vida。** 为厄瓜多尔职位导出的简历使用 A4 纸，除非你在设置中选择了纸张大小。报纸 [Primicias](https://www.primicias.ec/revistagestion/tu-dinero/hoja-vida-exitosa-abra-puertas-99996/) 说照片可有可无，并建议不写婚姻状况和子女。Alex 不会加入你的照片和出生日期，核对页面也不会添加与此有关的提示。

## Alex 留给你的内容及原因

- **证件号码和银行信息：** 你的 cédula、RUC（税号）、护照号码和驾照号码，以及银行账户。
- **你是谁：** 性别、国籍、族裔、宗教、政治、工会会员身份和性取向。
- **健康与家庭：** 残疾或残疾人证（carné del CONADIS）、血型、怀孕、出生日期和出生地、年龄、婚姻状况（estado civil）、子女和受供养人（cargas familiares）。
- **你的处境：** IESS（社会保险）的参保情况、债务和信用报告、警方记录和犯罪记录、兵役证（libreta militar）和投票证明（certificado de votación）。

这些问题确实会出现。一家合作社 2019 年的[求职申请表](https://www.jep.coop/documents/20182/41979/Solicitud-Empleo.pdf/5e534d24-cf9a-48ce-8925-a47efd9d21bc)就问到婚姻状况（estado civil）、有多少受供养人、欠多少债，以及是否持有 CONADIS 卡。

对其中一些问题，厄瓜多尔法律站在你这一边。[《劳动法典》（Código del Trabajo）](https://faolex.fao.org/docs/pdf/ecu213857.pdf)（第 79 条）规定同工同酬，不论年龄、性别、族裔、宗教、政治、性取向、健康或残疾。据律师事务所 [NMS](https://nmslaw.com.ec/blog/2025/08/25/normativa-discriminacion-violencia-acoso-laboral-ecuador/) 介绍，劳动部 2025 年的一项部令规定，私营雇主不得要求求职者提供怀孕或 HIV 检测、工会信息或照片。此外，[数据保护法](https://procuraduria.utpl.edu.ec/sitios/documentos/NormativasPublicas/Ley%20de%20Org%C3%A1nica%20de%20Protecci%C3%B3n%20de%20Datos.pdf)把你的健康、族裔、宗教和政治列为敏感数据。清单中的其余内容是 Alex 自己的规则。

当表格问到这些内容时，Alex 会把该栏留空，并以表格上的原始标签列入 **“发送前，请自己填写以下内容”**。这些答案由你在浏览器窗口中自己输入。

## Alex 如何识别 cédula

Alex 的设计就是绝不保存政府证件号码、支付信息或出生日期。cédula 有十位数字，厄瓜多尔的手机号码也是十位。cédula 的最后一位是校验位，但大约每十个普通电话号码中就有一个会碰巧通过这项校验。

所以 Alex 会看号码是怎么写的，以及旁边有什么。“Cédula 1714307103”绝不会被保存，带连字符的“171430710-3”也一样。同样的十位数字连在一起写，又没有任何文字说明是什么，看起来就像电话号码，也会被当作电话号码处理。个人的 RUC 就是 cédula 后面加上 001，即使没有名称，Alex 也能识别。

Alex 保存的信息都留在你的电脑上，在系统支持时存放在加密的数据库中。AI 模型看到的是占位符，而不是你的联系方式和地址。[隐私设计页面](/privacy-by-design)介绍了具体的做法。

## Alex 仍然从不替你发送申请

**Alex 绝不会提交申请。** Alex 会在最后一个按钮（例如“Postular”或“Enviar”）之前停下，向你展示填写了什么，并列出留给你的内容。准备好后，由你自己点击发送按钮。浏览器代理同样是可选的：你可以用 Alex 写好的文件自己手动申请。

## 尚未经厄瓜多尔当地人核对

我们根据公开资料构建了对厄瓜多尔的支持，例如上面提到的法律，以及经合组织（OECD）关于税号的页面。每个来源都连同我们阅读的日期记录在 Alex 的代码中。关于 cédula 的校验位，我们没有找到官方文本，所以 Alex 采用了一个被广泛使用的开源库中的规则。目前还没有住在厄瓜多尔、真正填写这些表格的人核对过这些标签。

因此，当厄瓜多尔是你居住的国家时，“你的信息”中会显示一条提示，并附有 **报告问题** 链接。该链接会用你自己的邮件应用打开一封写给我们的邮件；Alex 本身不发送任何内容。一封只写一行、附上栏位标签的邮件就很有帮助。

## 接下来

这次更新还新增了对[乌拉圭](/blog/alex-in-uruguay)、[危地马拉](/blog/alex-in-guatemala)、[哥斯达黎加](/blog/alex-in-costa-rica)、[玻利维亚](/blog/alex-in-bolivia)和[多米尼加共和国](/blog/alex-in-dominican-republic)的支持，每个国家都有单独的文章。Alex 此前已经支持[西班牙](/blog/alex-in-spain)、[墨西哥](/blog/alex-in-mexico)、[阿根廷](/blog/alex-in-argentina)、[智利](/blog/alex-in-chile)、[哥伦比亚](/blog/alex-in-colombia)和[秘鲁](/blog/alex-in-peru)的求职申请。从2.2.0版起，Alex也适用于萨尔瓦多、洪都拉斯、尼加拉瓜、巴拿马、巴拉圭和委内瑞拉。

## 简而言之

Alex 现在会在厄瓜多尔的求职表格中填写你的姓名、电子邮箱、手机号码、期望薪资，以及包含 provincia 的地址。cantón 和 parroquia 留给你自己填。cédula、RUC 和其他个人答案都留在你自己手里，而且 Alex 绝不会点击发送按钮。

为你在厄瓜多尔的下一份申请[下载 Alex](/download)，并在[隐私设计页面](/privacy-by-design)了解 Alex 如何把你的信息留在你的电脑上。

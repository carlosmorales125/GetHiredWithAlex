---
title: Alex 现已支持玻利维亚的求职申请
description: Alex 现在能用西班牙语或英语填写玻利维亚的求职表格，包括 zona 和 departamento。你的 C.I.、NIT 和其他个人信息留在你自己手里。
date: 2026-12-25
author: Quanhex
tags:
  - 隐私
  - 简历
translationKey: alex-in-bolivia
translatedFrom:
  language: en
  hash: e31646097e837c91
draft: false
---

Alex 早就能用西班牙语为你写 currículum（简历）和求职信，但玻利维亚的申请表以前还得你自己填。这些表格会问你的 carnet de identidad（身份证）及其签发地、你的 zona（片区）和 departamento（省），而且常常还问你的 AFP（养老基金）和 libreta militar（兵役证）。

这次更新改变了这一点。Alex 会填写你的信息能够回答的内容，其余的有意交还给你。下面介绍哪些功能可用、Alex 把哪些留给你以及原因，还有你可以怎样帮忙。

## 在玻利维亚求职时能用的功能

**你的信息：以玻利维亚为居住国家。** 在设置中，或在首次设置时，你可以把玻利维亚选为你居住的国家。之后，Alex 会按玻利维亚表格的方式询问你的地址：街道和门牌号、zona、城市和 departamento。Alex 不会询问邮政编码。

**Alex 能认出职位是否在玻利维亚。** Alex 会根据招聘信息中的工作地点（例如“Cochabamba”“Santa Cruz de la Sierra”或“La Paz, Bolivia”）和网址以 `.bo` 结尾的网站，判断职位所在的国家。单独的“La Paz”“Santa Cruz”和“Sucre”是好几个国家都有的地名，所以 Alex 不会去猜。

**zona 和 departamento，各归其位。** “Dirección”填你的街道和门牌号，“Zona”填你的 zona，“Departamento”填你的 departamento。“你的信息”不保存 provincia（县）或 municipio（市镇），所以 Alex 会问你，而不是填入相近的内容。

**填的是你期望的薪资，不是你目前的薪资。** “Pretensión salarial”填“你的信息”中的期望薪资。询问你目前薪资的栏位，Alex 一律会问你。

**Alex 还会填写哪些内容。** 选择“帮我填写”后，Alex 会填写你的名（nombres）、姓（apellidos）、电子邮箱和手机号码（celular）。在核对页面上，每个答案旁边都会显示它的来源。

**你的 currículum。** 为玻利维亚职位导出的简历使用 [A4 纸](https://en.wikipedia.org/wiki/ISO_216)，除非你在设置中选择了纸张大小。玻利维亚的一些简历格式，例如[众议院自己的格式](https://diputados.gob.bo/wp-content/uploads/2024/02/Formato-Hoja-de-Vida.docx)，要求提供照片和出生日期。Alex 两样都不会加入，并会在核对页面上告诉你，由你来决定。

## Alex 留给你的内容及原因

- **证件号码和银行信息：** 你的 cédula 或 carnet de identidad（C.I.）及其补充码和签发地、NIT（税号）、NUA 或 CUA（养老金号码）、护照号码、驾照号码和 libreta militar 号码，以及银行账户。
- **你是谁：** 性别、国籍、宗教、政治、工会会员身份和性取向，以及你是否认同自己属于某个原住民族。
- **健康与家庭：** 残疾、血型、怀孕、出生日期和出生地、年龄、婚姻状况（estado civil）和子女。
- **你的处境：** 医疗保险基金（caja de salud）、AFP 或 Gestora（国家养老金管理机构）、犯罪记录和兵役。

在这方面，玻利维亚法律站在你这一边。[第 045 号法律](https://www.bcb.gob.bo/webdocs/normativa/leyes/Ley045.pdf)规定，凡因性别、年龄、出身、文化、宗教、政治、婚姻状况、健康、残疾或怀孕等原因作出区别对待，并因此剥夺平等权利的，都属于歧视。[宪法](https://pdba.georgetown.edu/Constitutions/Bolivia/bolivia09.html)规定，不得因婚姻状况、怀孕、年龄、外貌或子女数量而歧视或解雇女性。清单中的其余内容是 Alex 自己的规则。

当表格问到这些内容时，Alex 会把该栏留空，并以表格上的原始标签列入 **“发送前，请自己填写以下内容”**。这些答案由你在浏览器窗口中自己输入。

Alex 的设计就是绝不保存政府证件号码、支付信息或出生日期。C.I. 是一个较短的号码，我们没有发现它带有校验位，所以 Alex 靠名称来识别它：“C.I. 4567890”不会被保存，而同样的数字单独出现时，看起来就和其他数字一样。

Alex 保存的信息都留在你的电脑上，在系统支持时存放在加密的数据库中。AI 模型看到的是占位符，而不是你的联系方式和地址。[隐私设计页面](/privacy-by-design)介绍了具体的做法。

## Alex 仍然从不替你发送申请

**Alex 绝不会提交申请。** Alex 会在最后一个按钮（例如“Postular”或“Enviar”）之前停下，向你展示填写了什么，并列出留给你的内容。准备好后，由你自己点击发送按钮。浏览器代理同样是可选的：你可以用 Alex 写好的文件自己手动申请。

## 尚未经玻利维亚当地人核对

我们根据公开资料构建了对玻利维亚的支持，例如上面提到的法律，以及劳动部的工资表指南。每个来源都连同我们阅读的日期记录在 Alex 的代码中。关于 C.I. 或 CUA 有几位数字，我们没有找到官方文本。目前还没有住在玻利维亚、真正填写这些表格的人核对过这些标签。

因此，当玻利维亚是你居住的国家时，“你的信息”中会显示一条提示，并附有 **报告问题** 链接。该链接会用你自己的邮件应用打开一封写给我们的邮件；Alex 本身不发送任何内容。一封只写一行、附上栏位标签的邮件就很有帮助。

## 接下来

这次更新还新增了对[厄瓜多尔](/blog/alex-in-ecuador)、[乌拉圭](/blog/alex-in-uruguay)、[危地马拉](/blog/alex-in-guatemala)、[哥斯达黎加](/blog/alex-in-costa-rica)和[多米尼加共和国](/blog/alex-in-dominican-republic)的支持，每个国家都有单独的文章。Alex 此前已经支持[西班牙](/blog/alex-in-spain)、[墨西哥](/blog/alex-in-mexico)、[阿根廷](/blog/alex-in-argentina)、[智利](/blog/alex-in-chile)、[哥伦比亚](/blog/alex-in-colombia)和[秘鲁](/blog/alex-in-peru)的求职申请。从2.2.0版起，Alex也适用于萨尔瓦多、洪都拉斯、尼加拉瓜、巴拿马、巴拉圭和委内瑞拉。

## 简而言之

Alex 现在会在玻利维亚的求职表格中填写你的姓名、电子邮箱、手机号码、期望薪资，以及包含 zona 和 departamento 的地址。provincia、municipio 和目前的薪资，Alex 会问你。C.I.、NIT、CUA 和其他个人答案都留在你自己手里，而且 Alex 绝不会点击发送按钮。

为你在玻利维亚的下一份申请[下载 Alex](/download)，并在[隐私设计页面](/privacy-by-design)了解 Alex 如何把你的信息留在你的电脑上。

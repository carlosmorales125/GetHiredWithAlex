---
title: Alex 现已支持委内瑞拉的求职申请
description: Alex 现在能用西班牙语或英语填写委内瑞拉的求职表格，包括 urbanización、城市和 estado。你的 cédula、RIF 和个人答案留在你自己手里。
date: 2026-12-25
author: Quanhex
tags:
  - 隐私
  - 简历
translationKey: alex-in-venezuela
translatedFrom:
  language: en
  hash: 86192688f9f3919b
draft: false
---

Alex 早就能用西班牙语为你写 currículum（简历）和求职信，但委内瑞拉的申请表以前还得你自己填。这些表格会问你带有 V 或 E 的 cédula（身份证）、RIF（税号）、urbanización（住宅区）、municipio（市镇）和 estado（州），而且常常还问你的 carga familiar（受抚养人）。

这次更新改变了这一点。Alex 会填写你的信息能够回答的内容，其余的有意交还给你。下面介绍哪些功能可用、Alex 把哪些留给你以及原因，还有你可以怎样帮忙。

## 在委内瑞拉求职时能用的功能

**你的信息：以委内瑞拉为居住国家。** 在设置中，或在首次设置时，你可以把委内瑞拉选为你居住的国家。之后，Alex 会询问你的街道和楼宇、urbanización 或 sector（片区）、城市、邮政编码和 estado。各个 estado 用的是现在的名称，所以列表里有 La Guaira，而不是 Vargas。

**Alex 能认出职位是否在委内瑞拉。** Alex 会根据招聘信息中的工作地点（例如“Caracas”“Maracaibo”或“Valencia, Carabobo”）和网址以 `.ve` 结尾的网站，判断职位所在的国家。单独的“Valencia”“Mérida”和“Trujillo”是好几个国家都有的地名，所以 Alex 不会去猜。单独的“Barcelona”会理解为西班牙的那座城市；“Barcelona, Anzoátegui”则理解为委内瑞拉的那座。

**你的地址，每个部分各归其位。** “Dirección de habitación”填你的街道和楼宇，“Urbanización”和“Sector”填你的 urbanización，“Estado”填你的 estado，“Zona postal”填你的邮政编码。“你的信息”不保存 municipio 或 parroquia（municipio 之下的小行政区），所以 Alex 会问你，而不是填入相近的内容。

**两个电话，不是同一个号码填两次。** “Teléfono celular”填你的电话号码。“Teléfono habitación”是家里的电话，Alex 会问你。

**填的是你期望的薪资，不是你以前的薪资。** “Sueldo al que aspira”填“你的信息”中的期望薪资。询问你目前或上一份薪资的栏位，Alex 一律会问你。

**Alex 还会填写哪些内容。** 选择“帮我填写”后，Alex 会填写你的名（nombres）、姓（apellidos）和电子邮箱。在核对页面上，每个答案旁边都会显示它的来源。

**你的 currículum。** 为委内瑞拉职位导出的简历使用 Letter 纸（tamaño carta），除非你在设置中选择了纸张大小。有些雇主，例如[一所大学在自己的求职申请表中](http://login.unica.edu.ve/descargas/p_solicitud_empleo.pdf)，要求提供照片和出生日期。Alex 两样都不会加入，并会在核对页面上告诉你，由你来决定。

## Alex 留给你的内容及原因

- **证件号码和银行信息：** 你的 cédula de identidad、RIF、IVSS（社会保险）参保号码、护照号码和驾照号码、银行账户，以及 pago móvil（手机银行付款）信息。
- **你是谁：** 性别、族裔、国籍、宗教、政治、工会会员身份和性取向，以及 Carnet de la Patria（“祖国卡”）。
- **健康与家庭：** 残疾、血型、怀孕、出生日期和出生地、年龄、婚姻状况（estado civil）和受抚养人（carga familiar）。
- **你的处境：** 你在 IVSS 或 FAOV（住房储蓄基金）的登记情况、犯罪记录和兵役登记。

在这方面，委内瑞拉法律站在你这一边。[劳动法（LOTTT）](https://mronline.org/wp-content/uploads/2018/12/lott_tabloideminciweb.pdf)第 21 条禁止在就业机会上因种族、性别、年龄、婚姻状况、工会会员身份、宗教、政治观点、国籍、性取向、残疾或社会出身而歧视。该法规定，求职申请表不得违反这一点，任何人也不得因犯罪记录而在工作中受到歧视。清单中的其余内容是 Alex 自己的规则。

Carnet de la Patria 之所以在清单上，是因为据委内瑞拉组织 Acceso a la Justicia 称，它曾被用来[追踪人们如何投票](https://accesoalajusticia.org/regimen-institucionalizo-carnet-patria-para-intimidar-discriminar-poblacion/)。要不要回答由你决定，而不是由 Alex 决定。

当表格问到这些内容时，Alex 会把该栏留空，并以表格上的原始标签列入 **“发送前，请自己填写以下内容”**。这些答案由你在浏览器窗口中自己输入。

Alex 的设计就是绝不保存政府证件号码、支付信息或出生日期。Alex 保存的信息都留在你的电脑上，在系统支持时存放在加密的数据库中。AI 模型看到的是占位符，而不是你的联系方式和地址。[隐私设计页面](/privacy-by-design)介绍了具体的做法。

## Alex 仍然从不替你发送申请

**Alex 绝不会提交申请。** Alex 会在最后一个按钮（例如“Postularme”或“Enviar”）之前停下，向你展示填写了什么，并列出留给你的内容。准备好后，由你自己点击发送按钮。浏览器代理同样是可选的：你可以用 Alex 写好的文件自己手动申请。

## 尚未经委内瑞拉当地人核对

我们根据公开资料构建了对委内瑞拉的支持，例如劳动法、宪法和一所大学的求职申请表。每个来源都连同我们阅读的日期记录在 Alex 的代码中。关于 cédula 有几位数字，或者 RIF 的最后一位数字如何计算，我们没有找到官方文本。目前还没有住在委内瑞拉、真正填写这些表格的人核对过这些标签。

因此，当委内瑞拉是你居住的国家时，“你的信息”中会显示一条提示，并附有 **报告问题** 链接。该链接会用你自己的邮件应用打开一封写给我们的邮件；Alex 本身不发送任何内容。一封只写一行、附上栏位标签的邮件就很有帮助。

## 接下来

这次更新还新增了对[萨尔瓦多](/blog/alex-in-el-salvador)、[洪都拉斯](/blog/alex-in-honduras)、[尼加拉瓜](/blog/alex-in-nicaragua)、[巴拿马](/blog/alex-in-panama)和[巴拉圭](/blog/alex-in-paraguay)的支持，每个国家都有单独的文章。Alex 此前已经支持邻国[哥伦比亚](/blog/alex-in-colombia)和[巴西](/blog/alex-in-brazil)的求职申请，也支持[厄瓜多尔](/blog/alex-in-ecuador)、[秘鲁](/blog/alex-in-peru)、[多米尼加共和国](/blog/alex-in-dominican-republic)和[西班牙](/blog/alex-in-spain)等西班牙语国家的求职申请。

## 简而言之

Alex 现在会在委内瑞拉的求职表格中填写你的姓名、电子邮箱、手机号码、期望薪资，以及包含 urbanización、城市、estado 和 zona postal 的地址。municipio、parroquia、家里的电话和上一份薪资，Alex 会问你。cédula、RIF 和其他个人答案都留在你自己手里，而且 Alex 绝不会点击发送按钮。

为你在委内瑞拉的下一份申请[下载 Alex](/download)，并在[隐私设计页面](/privacy-by-design)了解 Alex 如何把你的信息留在你的电脑上。

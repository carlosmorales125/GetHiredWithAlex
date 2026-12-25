---
title: Alex 现已支持巴拉圭的求职申请
description: Alex 现在能用西班牙语或英语填写巴拉圭的求职表格，包括 barrio、城市和 departamento。你的 C.I.、RUC 和个人答案留在你自己手里。
date: 2026-12-25
author: Quanhex
tags:
  - 隐私
  - 简历
translationKey: alex-in-paraguay
translatedFrom:
  language: en
  hash: 33efefe1832ef88c
draft: false
---

Alex 早就能用西班牙语为你写 currículum（简历）和求职信，但巴拉圭的申请表以前还得你自己填。除了姓名和地址，这些表格还会问你的 cédula（身份证），常常问你的 RUC（税号），有时还问你是否向 IPS（社会保险）缴费。

这次更新改变了这一点。Alex 会填写你的信息能够回答的内容，其余的有意交还给你。下面介绍哪些功能可用、遇到瓜拉尼语表格会怎样、Alex 把哪些留给你以及原因，还有你可以怎样帮忙。

## 在巴拉圭求职时能用的功能

**你的信息：以巴拉圭为居住国家。** 在设置中，或在首次设置时，你可以把巴拉圭选为你居住的国家。之后，Alex 会询问你的街道和门牌号、barrio（街区）、城市、邮政编码和 departamento（省）。不属于任何 departamento 的亚松森也在同一个列表中。

**Alex 能认出职位是否在巴拉圭。** Alex 会根据招聘信息中的工作地点（例如“Asunción, Paraguay”“Ciudad del Este”或“San Lorenzo, Central”）和网址以 `.py` 结尾的网站，判断职位所在的国家。单独的“Asunción”“San Lorenzo”和“Concepción”是好几个国家都有的地名，所以 Alex 不会去猜。

**barrio、distrito 和 departamento，各归其位。** “Barrio”和“Barrio / Compañía”填你的 barrio，“Departamento”填你的 departamento。在巴拉圭，distrito（区）[就等同于 municipio（市镇）](https://prod.redatam.org/redpry/censos/cpv2022/glosario-indic-dem_2022.pdf)，所以“Distrito”“Municipio”和“Ciudad / Distrito”填你的城市，绝不会填你的 barrio。

**填的是你期望的薪资，不是你目前的薪资。** “Pretensión salarial”填“你的信息”中的期望薪资。询问你目前薪资的栏位，Alex 一律会问你。

**Alex 还会填写哪些内容。** 选择“帮我填写”后，Alex 会填写你的名（nombres）、姓（apellidos）、电子邮箱和手机号码（celular）。固定电话（“línea baja”）的栏位，Alex 会问你。在核对页面上，每个答案旁边都会显示它的来源。

**你的 currículum。** 为巴拉圭职位导出的简历使用 [A4 纸](https://en.wikipedia.org/wiki/ISO_216)，除非你在设置中选择了纸张大小。巴拉圭的一些简历格式，例如[一所国立大学自己的格式](https://medicina.uni.edu.py/wp-content/uploads/2024/11/CURRICULUM-.pdf)，要求提供照片和出生日期。Alex 两样都不会加入，并会在核对页面上告诉你，由你来决定。

## 瓜拉尼语表格

瓜拉尼语与西班牙语同为[巴拉圭的官方语言](https://en.wikipedia.org/wiki/Languages_of_Paraguay)，但 Alex 读不懂瓜拉尼语的表格。只有在我们核实过“发送”一类词语的语言里，Alex 才会去读表格上的按钮，而瓜拉尼语的词我们还没有核实过。

所以在瓜拉尼语表格上：

- **Alex 读不懂的栏位，Alex 会问你。** 凡是 Alex 看不懂标签的栏位，Alex 都会逐一问你。AI 模型仍可能根据标签把你的某项信息放进这样的栏位；核对页面会把这种栏位标为 **“由AI判断”**，方便你检查。
- **Alex 不点击任何瓜拉尼语按钮。** 如果继续下去的唯一办法是一个瓜拉尼语按钮，Alex 会停下来告诉你，由你自己点击。一个 Alex 读不懂的按钮，可能正是发送申请的那个按钮。

实际上，瓜拉尼语的表格大部分要由你自己填。

## Alex 留给你的内容及原因

- **证件号码和银行信息：** 你的 cédula de identidad（C.I.）、RUC 及其校验位（dígito verificador）、IPS 参保号码、护照号码和驾照号码，以及银行账户。
- **你是谁：** 性别、族裔、国籍、宗教、政治、工会会员身份和性取向。
- **健康与家庭：** 残疾、血型、怀孕、出生日期和出生地、年龄、婚姻状况（estado civil）和子女。
- **你的处境：** 你是否向 IPS 缴费、警方和法院记录，以及兵役。

对这份清单中的许多内容，巴拉圭法律站在你这一边。[宪法](https://pdba.georgetown.edu/Constitutions/Paraguay/para1992.html)不允许因族裔、性别、年龄、宗教、社会地位，或者政治或工会倾向而在劳动者之间进行歧视。[《劳动法典》](https://www.dnit.gov.py/web/portal-institucional/w/n-ley-n-213-93)的规定也大致相同。清单中的其余内容是 Alex 自己的规则。

当表格问到这些内容时，Alex 会把该栏留空，并以表格上的原始标签列入 **“发送前，请自己填写以下内容”**。这些答案由你在浏览器窗口中自己输入。

Alex 的设计就是绝不保存政府证件号码、支付信息或出生日期。Alex 保存的信息都留在你的电脑上，在系统支持时存放在加密的数据库中。AI 模型看到的是占位符，而不是你的联系方式和地址。[隐私设计页面](/privacy-by-design)介绍了具体的做法。

## Alex 仍然从不替你发送申请

**Alex 绝不会提交申请。** Alex 会在最后一个按钮（例如“Postularme”或“Enviar”）之前停下，向你展示填写了什么，并列出留给你的内容。准备好后，由你自己点击发送按钮。浏览器代理同样是可选的：你可以用 Alex 写好的文件自己手动申请。

## 尚未经巴拉圭当地人核对

我们根据公开资料构建了对巴拉圭的支持，例如宪法、税务机关的规定和人口普查。每个来源都连同我们阅读的日期记录在 Alex 的代码中。有些内容我们没能找到或读到：说明 C.I. 有几位数字的官方文本，以及新的数据保护法本身，该法[到 2027 年底才生效](https://www.abc.com.py/nacionales/2026/03/20/ley-de-datos-personales-en-paraguay-desde-cuando-entra-en-vigencia-y-que-cambia-para-los-ciudadanos/)。目前还没有住在巴拉圭、真正填写这些表格的人核对过这些标签。

因此，当巴拉圭是你居住的国家时，“你的信息”中会显示一条提示，并附有 **报告问题** 链接。该链接会用你自己的邮件应用打开一封写给我们的邮件；Alex 本身不发送任何内容。一封只写一行、附上栏位标签的邮件就很有帮助。如果你会填写瓜拉尼语的求职表格，告诉我们按钮上用的是哪些词，也会对我们有帮助。

## 接下来

这次更新还新增了对[萨尔瓦多](/blog/alex-in-el-salvador)、[洪都拉斯](/blog/alex-in-honduras)、[尼加拉瓜](/blog/alex-in-nicaragua)、[巴拿马](/blog/alex-in-panama)和[委内瑞拉](/blog/alex-in-venezuela)的支持，每个国家都有单独的文章。Alex 此前已经支持巴拉圭的邻国[阿根廷](/blog/alex-in-argentina)、[玻利维亚](/blog/alex-in-bolivia)和[巴西](/blog/alex-in-brazil)的求职申请，也支持[乌拉圭](/blog/alex-in-uruguay)、[智利](/blog/alex-in-chile)和[西班牙](/blog/alex-in-spain)等西班牙语国家的求职申请。

## 简而言之

Alex 现在会在巴拉圭的求职表格中填写你的姓名、电子邮箱、手机号码、期望薪资，以及包含 barrio、城市和 departamento 的地址。目前的薪资，Alex 会问你。C.I.、RUC 和其他个人答案都留在你自己手里，瓜拉尼语的表格大部分由你自己填，而且 Alex 绝不会点击发送按钮。

为你在巴拉圭的下一份申请[下载 Alex](/download)，并在[隐私设计页面](/privacy-by-design)了解 Alex 如何把你的信息留在你的电脑上。

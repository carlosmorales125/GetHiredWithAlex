---
title: Alex 现已支持墨西哥的求职申请
description: Alex 现在能填写墨西哥的求职表格，包括 colonia 和地址中的门牌号。你的 CURP、RFC 和 NSS 留在你自己手里。
date: 2026-12-24
author: Quanhex
tags:
  - 隐私
  - 简历
translationKey: alex-in-mexico
translatedFrom:
  language: en
  hash: e99a5acedc828bc9
draft: false
---

填过墨西哥 [solicitud de empleo](https://novoresume.com/es/recursos/solicitud-de-empleo)（求职申请表）的人都知道它要问多少东西：带 colonia（街区）的地址，然后是 CURP（个人身份代码）、带 homoclave（末尾识别码）的 RFC（税号）、社会保障号码、年龄、婚姻状况（estado civil），以及有多少人靠你供养。网上的表格也常常问同样的内容。

现在，Alex 会用你保存的信息填写普通栏位，把涉及个人隐私的栏位交还给你。下面介绍哪些功能可用、哪些留在你自己手里，以及哪些地方我们还需要有人帮忙核对。

## 在墨西哥求职时能用的功能

**你的信息：以墨西哥为居住国家。** 在设置中，或在首次设置时，你可以把墨西哥选为你居住的国家。之后“你的信息”会按墨西哥的方式询问你的地址：门牌号有单独的栏位，还有 colonia（中文界面显示为“街区”）、五位数的邮政编码和州；如果某个电话号码看起来不像墨西哥号码，也会提醒你。

**Alex 能认出职位是否在墨西哥。** 你添加职位时，Alex 会根据招聘信息中的工作地点判断国家：可以是蒙特雷、蒂华纳或坎昆这样的城市，可以是州，也可以是“Monterrey, NL”这样的简写。有些地名在好几个国家都有。单凭“Guadalajara”“León”或“Mérida”，Alex 无法知道职位在哪里，但“Guadalajara, Jalisco”就可以。

**西班牙语或英语表格。** “Nombre(s)”填你的名，“Apellidos”填你的姓。“Correo electrónico”“Teléfono celular”“Calle”“Colonia”“Código postal”“Ciudad”和“Estado”根据“你的信息”填写，期望薪资（“Sueldo deseado”）也是如此。你目前的薪资，Alex 会问你。在核对页面上，每个答案旁边都会显示它的来源。

**“Municipio”和“Alcaldía”（市镇和墨西哥城的区）不会用你的城市来填。** 它们的名称往往与城市名不同：例如，坎昆位于名为 Benito Juárez 的 municipio。请仔细检查这些栏位。

**你的简历。** 为墨西哥职位导出的简历使用 Letter 纸，即[当地常用的尺寸](<https://en.wikipedia.org/wiki/Letter_(paper_size)>)，除非你在设置中选择了其他尺寸。Alex 不会加入照片和你的出生日期：一些指南说，[墨西哥简历上附照片不太常见](https://www.jobseeker.com/es/curriculum-vitae/articulos/curriculum-mexicano)，个人资料应该写在 solicitud 里。

## Alex 留给你的内容及原因

无论是西班牙语还是英语，下面这些问题 Alex 都不会替你回答：

- **证件号码和银行信息：** 你的 CURP、RFC、社会保障号码（NSS）、选民证（INE、clave de elector）、兵役证（cartilla militar）、护照号码和驾照号码，以及 CLABE（银行间账户代码）、银行账号或卡号。
- **你是谁：** 性别、国籍、移民身份、族裔或是否属于原住民社区、宗教、政治、工会会员身份和性取向。
- **家庭：** 婚姻状况（estado civil）、子女、靠你供养的人（“Dependientes económicos”）和父母的姓名。
- **健康与出生：** 残疾、健康状况、血型、怀孕、出生日期和出生地、出生证明、年龄，以及一些表格要求的照片。
- **你的过去和其他人：** 犯罪记录、兵役，以及你的紧急联系人。

墨西哥的[《联邦劳动法》](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf)规定，雇主不得因出身、性别、年龄、残疾、社会状况、健康、宗教、观点、性偏好或婚姻状况而拒绝劳动者（第 133 条）。[联邦反歧视法](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPED.pdf)还列出了其他原因，例如怀孕、家庭状况和犯罪记录。[2025 年 3 月的个人数据法](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf)把有关健康、族裔、信仰、政治观点和性偏好的数据视为敏感数据。清单中的其余内容是 Alex 自己针对所有国家的规则。

当表格问到这些内容时，Alex 会把该栏留空，并以表格上的原始标签列入 **“发送前，请自己填写以下内容”**。这些答案由你在浏览器窗口中自己输入。

Alex 从不保存自己识别出的证件号码。Alex 通过格式识别 CURP、带 homoclave 的 RFC 和 clave de elector，通过校验位识别 CLABE；上述任何一种号码，只要旁边写着名称，Alex 也能识别。没有名称标明的十一位 NSS 看起来和许多其他号码一样，所以如果你要输入它，请写明它的名称；最好是不写。

美国的平等机会答案只用于美国的表格：在这里的职位表格中，关于你的性别或族裔的问题始终由你自己回答。当 Alex 识别出这类个人问题时，绝不会保存你的答案，也绝不会请 AI 模型起草答案。

Alex 保存的信息都留在你的电脑上，在系统支持时存放在加密的数据库中。AI 模型看到的是占位符，而不是你的联系方式和地址，真实的值由 Alex 在你的电脑上填入。[隐私设计页面](/privacy-by-design)介绍了具体的做法。

## Alex 仍然从不替你发送申请

**Alex 绝不会提交申请。** Alex 会在最后一个按钮（例如“Enviar solicitud”或“Postularme”）之前停下，向你展示填写了什么、每个答案来自哪里，并列出你还需要自己填写的内容。你在浏览器窗口中检查所有内容，准备好后再自己点击发送按钮。

浏览器代理也是可选的：如果你更愿意手动填写表格，Alex 仍然会为你写好针对职位调整的简历和求职信。

## 尚未经墨西哥当地人核对

我们根据公开资料构建了对墨西哥的支持：上面提到的法律、万国邮政联盟的地址指南、有关各种证件号码的说明，以及关于 solicitud de empleo 和墨西哥简历的指南。每个来源都连同我们查阅的日期记录在 Alex 的代码中。西班牙语的栏位标签，还没有经过在墨西哥真正填写这些表格的人核对。

因此，当墨西哥是你居住的国家时，“你的信息”中会显示一条提示：“这些适用于墨西哥的信息，还没有当地居民检查过。”旁边有一个 **报告问题** 链接，会用你自己的邮件应用打开一封写给我们的邮件；Alex 本身不发送任何内容。

如果你住在墨西哥，发现哪里不对，请告诉我们。一封只写一行、附上栏位标签的邮件就很有帮助。

## 接下来

在同一版本中，Alex 现在也支持[西班牙](/blog/alex-in-spain)、[阿根廷](/blog/alex-in-argentina)、[智利](/blog/alex-in-chile)、[哥伦比亚](/blog/alex-in-colombia)和[秘鲁](/blog/alex-in-peru)的求职申请；[赤道几内亚](/blog/alex-in-equatorial-guinea)此前已经支持。从2.2.0版起，Alex也适用于萨尔瓦多、洪都拉斯、尼加拉瓜、巴拿马、巴拉圭和委内瑞拉。

## 简而言之

Alex 现在会在墨西哥的求职表格中填写你的姓名、电子邮箱、电话号码、包含 colonia 的地址和期望薪资。CURP、RFC、NSS、银行信息、出生日期、婚姻状况、受供养人、健康和其他个人问题都留给你，而且 Alex 绝不会点击发送按钮。

为你在墨西哥的下一份申请[下载 Alex](/download)，并在[隐私设计页面](/privacy-by-design)了解你的信息如何留在你的电脑上。

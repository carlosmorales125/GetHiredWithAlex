---
title: Alex 现已支持加拿大的求职申请
description: Alex 现在能用英语和法语填写加拿大的求职表格。你的 SIN 和对就业公平（employment equity）问题的回答留在你自己手里。
date: 2026-12-26
author: Quanhex
tags:
  - 隐私
  - 简历
translationKey: alex-in-canada
translatedFrom:
  language: en
  hash: bf4224676ca099c1
draft: false
---

加拿大的申请表看上去可能和美国的一模一样。它往往就在同样的申请网站上，姓名、地址和简历的栏位也相同。区别在更下面：填的是加拿大的省，而不是美国的州；会问你是否有合法资格在加拿大工作；还有一组关于你是谁的自愿回答问题，而它们并不是美国的那一组。

最后这些问题在这里最为重要。如果你保存过美国平等就业机会问题的回答，分不清这两个国家的工具就可能把它们填进加拿大的表格。Alex 分得清。下面介绍哪些功能可用、Alex 把哪些留给你以及原因，还有你可以怎样帮忙。

## 在加拿大求职时能用的功能

**英语、法语或双语表格。** “First name”“Prénom”和“First name / Prénom”，Alex 都一样填写。职位用英语发布时，Alex 也能填写法语表格。“Nom”填你的姓，而“Nom de naissance”（出生时的姓名）可能是另一个姓名，所以 Alex 会问你。

**你的省份，按表格使用的名称填写。** “你的信息”会询问你的地址，包括城市、省份和邮政编码。如果你保存的是“QC”，遇到提供“Québec”或“Quebec”的列表时，仍然会选中正确的选项。你的公寓号留在街道那一行，所以单独的单元号栏位，Alex 会问你，魁北克的“Région administrative”（行政区）也一样。

**Alex 能认出职位是否在加拿大。** Alex 会根据招聘信息中的工作地点（例如“Toronto, ON”“Montréal”或“Remote - Canada”）和网址以 `.ca` 结尾的网站，判断职位所在的国家。“London, ON”在加拿大，而单独的“London”不足以判断。“San Francisco, CA”仍然是加利福尼亚。“Ontario, CA”可能是安大略省，也可能是加利福尼亚的那座城市，所以 Alex 不会去猜。

**你是否可以在加拿大工作。** “Are you legally entitled to work in Canada?”（你是否有合法资格在加拿大工作？）填你为加拿大保存的回答。如果你只为其他国家（例如美国）保存过回答，Alex 会问你。

**填的是你期望的薪资，不是你现在的薪资。** “Salary expectations”和“Attentes salariales”填你的期望薪资。询问你目前或上一份薪资的栏位，Alex 一律会问你。

**你的简历。** 为加拿大职位导出的简历使用 US Letter 纸，除非你在设置中选择了纸张大小。政府的 [Job Bank](https://www.jobbank.gc.ca/findajob/resources/write-good-resume) 建议不要放照片和年龄，Alex 两样都不会加入。

## Alex 留给你的内容及原因

- **证件号码和银行信息：** 你的社会保险号码（SIN，法语为 NAS），医保卡、驾照、护照、永久居民卡和工作许可的号码，以及银行信息。
- **就业公平（employment equity）问题：** 你是否为女性、原住民、少数族裔（visible minority）成员或残障人士，以及你的性别、人称代词和性取向。
- **你的身份和出身：** 你的公民身份、是否为永久居民、出生地和母语。
- **生活的其他方面：** 出生日期和年龄、婚姻状况和家庭、宗教、政治、健康、犯罪记录、照片和紧急联系人。

加拿大的资料对其中许多内容说得很清楚。联邦的 [SIN 业务守则](https://www.canada.ca/en/employment-social-development/services/sin/reports/code-of-practice.html)要求雇主不要在求职申请中索要 SIN。[安大略省人权委员会](https://www.ohrc.on.ca/en/iv-human-rights-issues-all-stages-employment/4-designing-application-forms)表示，申请表不应要求提供照片、出生日期、出生地或是否为永久居民，不过可以询问你是否有合法资格在加拿大工作。[魁北克的人权委员会](https://www.cdpdj.qc.ca/storage/app/media/publications/formulaire_emploi.pdf)用法语给出了类似的建议。清单中的其余内容是 Alex 自己的规则。

**就业公平问题有所不同：有些雇主有理由询问。** 联邦政府的[调查模板](https://www.canada.ca/en/employment-social-development/corporate/portfolio/labour/programs/employment-equity/tools-resources/workfore-survey-template.html)询问四个群体：女性、原住民、残障人士和少数族裔成员。这些并不是美国表格上的群体，而透露什么由你决定。因此，无论你为美国表格保存过什么，Alex 都绝不会在加拿大表格上回答这些问题。无法判断职位在哪个国家时，Alex 也同样处理。

当表格问到这些内容时，Alex 会把该栏留空，并以表格上的原始标签列入 **“发送前，请自己填写以下内容”**。这些答案由你在浏览器窗口中自己输入。

Alex 的设计就是绝不保存政府证件号码、支付信息或出生日期。Alex 保存的信息都留在你的电脑上，在系统支持时存放在加密的数据库中。AI 模型看到的是占位符，而不是你的联系方式和地址。[隐私设计页面](/privacy-by-design)介绍了具体的做法。

## Alex 仍然从不替你发送申请

**Alex 绝不会提交申请。** Alex 会在最后一个按钮（例如“Submit application”或“Soumettre ma candidature”）之前停下，向你展示填写了什么，并列出留给你的内容。准备好后，由你自己点击发送按钮。浏览器代理同样是可选的：你可以用 Alex 写好的文件自己手动申请。

## 尚未经加拿大当地人核对

我们根据公开资料构建了对加拿大的支持，例如上面提到的那些。每个来源都连同我们阅读的日期记录在 Alex 的代码中。各省的法律不同，我们读的是安大略省和魁北克省的指引，而不是每个省的。目前还没有住在加拿大、真正填写这些表格的人核对过这些标签，英语和法语的都没有。

因此，当加拿大是你居住的国家时，“你的信息”中会显示一条提示，并附有 **报告问题** 链接。该链接会用你自己的邮件应用打开一封写给我们的邮件；Alex 本身不发送任何内容。一封只写一行、附上栏位标签的邮件就很有帮助。

## 接下来

这次更新还新增了对[法国](/blog/alex-in-france)、[摩纳哥](/blog/alex-in-monaco)、[海地](/blog/alex-in-haiti)、[科特迪瓦](/blog/alex-in-ivory-coast)和[塞内加尔](/blog/alex-in-senegal)的支持。接下来是其他法语国家。

## 简而言之

Alex 现在会在加拿大的英语和法语求职表格中填写你的姓名、联系方式、地址、期望薪资，以及你是否可以在加拿大工作。你的 SIN、身份和每一个就业公平问题都留在你自己手里，而且 Alex 绝不会点击发送按钮。

[下载 Alex](/download)，在你下一次申请加拿大的职位时试用，并在[隐私设计页面](/privacy-by-design)了解 Alex 如何把你的信息留在你的电脑上。

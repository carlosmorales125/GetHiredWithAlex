---
title: Alex 现已支持爱尔兰的求职申请
description: Alex 现在能填写爱尔兰的求职表格，郡和 Eircode（邮政编码）各归其位。你的 PPS number 和关于个人背景的答案留在你自己手里。
date: 2026-12-27
author: Quanhex
tags:
  - 隐私
  - 简历
translationKey: alex-in-ireland
translatedFrom:
  language: en
  hash: c7591cadf29cfa3d
draft: false
---

Alex 早就能为爱尔兰的职位写简历和求职信，但申请表本身以前还得你自己填。爱尔兰的表格会问 Eircode（邮政编码）、可能写作“Dublin”“Co. Dublin”或“County Dublin”的郡、你的 PPS number（个人公共服务号码），有时还会问你持有哪一种移民许可印章（stamp）。把它们当成美国或英国表格来处理的助手，会填错其中一些内容。

这次更新改变了这一点。Alex 会填写你的信息能够回答的内容，其余的有意交还给你。下面介绍哪些功能可用、Alex 把哪些留给你以及原因，还有你可以怎样帮忙。

## 在爱尔兰求职时能用的功能

**你的信息：以爱尔兰为居住国家。** 在设置中，或在首次设置时，你可以把爱尔兰选为你居住的国家。之后，Alex 会按当地的写法询问你的地址：街道、社区（locality）、城镇或城市、郡（county）和 Eircode。

**Alex 能认出职位是否在爱尔兰。** Alex 会根据招聘信息中的工作地点（例如“Dublin 4”“Naas, Co. Kildare”或“Remote - Ireland”）和网址以 `.ie` 结尾的网站，判断职位所在的国家。几个国家共有的地名需要更多线索。“Dublin, OH”仍在美国，单独的“Waterford”不足以判断。“Belfast”在英国，即使招聘信息写的是“Belfast, Ireland”。如果招聘信息提到几个国家，例如“London or Dublin”，Alex 不会去猜。

**你的郡，不管列表怎么写。** 无论列表里只有郡名，还是郡名前带有“Co.”或“County”，Alex 都能找到你的郡。“Meath”绝不会被当成“Westmeath”。在国家列表中，Alex 会选“Ireland”（爱尔兰）或“Republic of Ireland”（爱尔兰共和国），绝不会选“Northern Ireland”（北爱尔兰）。

**你的 Eircode。** [Eircode](https://en.wikipedia.org/wiki/Eircode) 有七个字符，每个地址都有唯一的一个。Alex 会根据爱尔兰的地址填写。如果你保存的地址在别的国家，Alex 会问你，而不是把那个国家的邮政编码填进去。

**填的是你期望的薪资，不是你现在的薪资。** 如果表格要的货币和计薪周期与你保存的一致，“Salary expectations”（期望薪资）就会填入“你的信息”中的期望薪资。“Current salary”（目前薪资），Alex 一律会问你；以千为单位的数额也一样。

**工作许可。** 对于“Do you have the right to work in Ireland?”（你是否有权在爱尔兰工作？）这样直接的问题，Alex 只根据你为爱尔兰保存的许可来回答。为英国或某个欧盟国家保存的不算。你持有哪一种印章（stamp），以及涉及关键技能就业许可（Critical Skills Employment Permit）和共同旅行区（Common Travel Area）的问题，Alex 会问你，由你选择答案。

**Alex 还会填写哪些内容。** 选择“帮我填写”后，Alex 会填写你的姓名、电子邮箱和第一个电话号码。第二个电话号码和固定电话，Alex 会问你。推荐人（referee）的姓名、邮箱或电话，绝不会填成你自己的。在核对页面上，每个答案旁边都会显示它的来源。

**你的简历。** 为爱尔兰职位导出的简历使用 [A4 纸](https://en.wikipedia.org/wiki/ISO_216)，除非你在设置中选择了纸张大小。Alex 不会加入照片、出生日期或婚姻状况。

## Alex 留给你的内容及原因

- **证件号码和账户：** 你的 PPS number（个人公共服务号码），护照和驾照号码，移民卡（IRP）和就业许可的号码，以及你的 IBAN（国际银行账号）。
- **你是谁：** 称谓、性别和人称代词、族裔、是否属于 Traveller 社群（爱尔兰的少数族群 Irish Travellers）、宗教、政治、工会会员身份、性取向，以及国籍或公民身份。“Are you an EEA National?”（你是欧洲经济区国家的国民吗？）也包括在内。
- **健康与家庭：** 残疾、健康状况、你可能需要的便利安排（accommodations）、出生日期和年龄、婚姻状况（civil status），以及家庭状况（family status）。
- **你的过去：** 曾用名、定罪记录、警方（Garda）调查和破产。

在这方面，法律站在你这边。[《就业平等法》（Employment Equality Act）](https://www.irishstatutebook.ie/eli/1998/act/21/section/6/enacted/en/html)列出了雇主不得据以歧视的九项理由：性别、婚姻状况、家庭状况、性取向、宗教、年龄、残疾、种族，以及是否属于 Traveller 社群。清单中的其余内容是 Alex 自己的规则。

当表格问到这些内容时，Alex 会把该栏留空，并以表格上的原始标签列入 **“发送前，请自己填写以下内容”**。这些答案由你在浏览器窗口中自己输入。

Alex 的设计就是绝不保存政府证件号码、支付信息或出生日期。即使表格把 PPS number 标为必填，也是如此：如果你决定提供，由你自己填进表格。Alex 保存的信息都留在你的电脑上，在系统支持时存放在加密的数据库中。AI 模型看到的是占位符，而不是你的联系方式和地址。[隐私设计页面](/privacy-by-design)介绍了具体的做法。

## Alex 仍然从不替你发送申请

**Alex 绝不会提交申请。** Alex 会在最后一个按钮（例如“Submit application”）之前停下，向你展示填写了什么，并列出留给你的内容。准备好后，由你自己点击发送按钮。浏览器代理同样是可选的：你可以用 Alex 写好的文件自己手动申请。

## 尚未经爱尔兰当地人核对

我们根据公开资料构建了这项支持，例如法律，以及公共医疗服务机构和一个郡议会的申请表。每个来源都连同我们阅读的日期记录在 Alex 的代码中。有些页面我们的工具无法读取，其中包括 Citizens Information 的页面。目前还没有住在爱尔兰、真正填写这些表格的人核对过这些标签。Alex 只读英语表格，不读爱尔兰语表格。

因此，当爱尔兰是你居住的国家时，“你的信息”中会显示一条提示，并附有 **报告问题** 链接。该链接会用你自己的邮件应用打开一封写给我们的邮件；Alex 本身不发送任何内容。一封只写一行、附上栏位标签的邮件就很有帮助。

## 接下来

这次更新还新增了对[英国](/blog/alex-in-the-uk)、[澳大利亚](/blog/alex-in-australia)和[新西兰](/blog/alex-in-new-zealand)的支持。Alex 此前已经支持[加拿大](/blog/alex-in-canada)和[新加坡](/blog/alex-in-singapore)，并计划支持更多英语国家。

## 简而言之

Alex 现在会在爱尔兰的求职表格中填写你的姓名、电子邮箱、电话、期望薪资，以及包含郡和 Eircode 的地址。你目前的薪资、印章（stamp）和许可，Alex 会问你。你的 PPS number、银行信息和关于个人背景的问题都留在你自己手里，而且 Alex 绝不会点击发送按钮。

[下载 Alex](/download)，在你下一次申请爱尔兰的职位时试用，并在[隐私设计页面](/privacy-by-design)了解 Alex 如何把你的信息留在你的电脑上。

---
title: 'Alex agora funciona para candidaturas em Luxemburgo'
description: 'Alex agora preenche formulários de vagas em Luxemburgo. Nome e endereço vão para os campos certos; sua “Civilité” e seu “Matricule” ficam com você.'
date: 2026-12-19
author: Quanhex
tags:
  - privacidade
  - currículos
translationKey: alex-in-luxembourg
translatedFrom:
  language: en
  hash: 3239238022cf5293
draft: false
---

Os formulários de Luxemburgo são em francês ou em alemão, muitas vezes em inglês, e perguntam o que um formulário americano nunca pergunta: sua civilité ou Anrede, seu état civil, sua nacionalidade, seu titre de séjour e seu matricule.

Alex já escrevia seu currículo e sua carta de apresentação sob medida, mas preencher o formulário de candidatura ainda era tarefa sua. Esta versão muda isso. Agora Alex preenche o que pode com os seus dados e devolve o resto a você de propósito. Veja o que funciona, o que Alex deixa para você e por quê, e como você pode ajudar.

## O que funciona para candidaturas em Luxemburgo

**Seus dados, com Luxemburgo como país de residência.** Em Configurações, ou na primeira configuração, você pode escolher Luxemburgo como seu país de residência. Alex então confere os números de telefone e avisa quando um deles não parece ser de Luxemburgo. Lá, o endereço tem campos separados para a rua, o número, o código postal de quatro dígitos (code postal) e a cidade.

**Alex sabe quando uma vaga é em Luxemburgo.** Quando você adiciona uma vaga, Alex descobre o país pelo local do anúncio, como Luxembourg ou Esch-sur-Alzette, e pelo site, como um endereço terminado em `.lu`.

**Rótulos dos formulários.** Alex reconhece os campos desses formulários em francês, alemão ou inglês, como “Prénom”, “Code postal” e “Localité”.

**Seu nome, sua rua e seu número.** Um campo chamado “Prénom” recebe seu primeiro nome, e um chamado “Nom”, seu sobrenome. Quando o formulário traz “Rue” e “N°” separados, cada um recebe a sua parte (por exemplo, “Route de Thionville” e “71”); quando um único campo pede os dois, como “Rue et numéro”, Alex os escreve na ordem usada lá.

**O número vem primeiro.** Em Luxemburgo, o número da casa vem antes da rua ([71, route de Berlin](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/luxEn.pdf)), então um campo único para os dois recebe o número primeiro. Seu matricule, o número de identificação nacional de treze dígitos, é reconhecido pelo formato e pelos dois dígitos verificadores e nunca é guardado. O luxemburguês não está entre os idiomas que Alex lê, e formulários nesse idioma são raros. Uma vaga em "Luxembourg" fica situada no país; uma em "Arlon", na Bélgica.

**O que Alex preenche.** Quando você escolhe “Preencha para mim”, Alex preenche os campos para os quais há uma resposta clara em Seus dados: seu nome, e-mail, telefone, o salário que você pretende e seu endereço, com código postal e cidade. Ao lado de cada resposta, a revisão mostra de onde ela veio.

Os currículos exportados para uma vaga em Luxemburgo usam [papel A4, como na maioria dos países fora da América do Norte](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), a menos que você tenha escolhido um tamanho de papel em Configurações. O [guia de currículo da ADEM](https://maison-orientation.public.lu/dam-assets/fichiers/publications/2022-and-prior/Guide-CV-2020-.pdf) diz que a data de nascimento, o estado civil e a nacionalidade são dados opcionais e que a foto não é obrigatória, embora os currículos de exemplo do guia tragam as duas. Por isso, a revisão traz uma observação para Luxemburgo: se os empregadores de lá esperam foto ou data de nascimento, acrescente-as por conta própria. Alex nunca guarda sua data de nascimento e deixa as duas de fora.

## O que Alex deixa para você, e por quê

Algumas perguntas dos formulários em Luxemburgo são sobre quem você é, não sobre o que você sabe fazer. Alex não as responde por você:

- **Números de documentos e dados bancários:** seu Matricule, os números da sua carteira de identidade e do seu passaporte, o número da sua carteira de motorista e seu IBAN ou outros dados bancários.
- **Quem você é:** seu tratamento (Civilité, Anrede), gênero, nacionalidade, autorização de residência ou de trabalho (Titre de séjour) e sua religião (Religion).
- **Família:** seu estado civil (État civil), seus filhos e perguntas sobre seus parentes.
- **Sua saúde e seu nascimento:** uma deficiência, sua saúde, sua data de nascimento, sua idade, seu local de nascimento e a foto que alguns formulários pedem.
- **Outras pessoas:** seus contatos de emergência. São dados de outra pessoa, então Alex nunca os preenche com os seus.

O Código do Trabalho ([artigo L.251-1, conforme o resumo da Elvinger Hoss](https://elvingerhoss.lu/insights/publications/legal-framework-and-practical-guidance-workplace-anti-discrimination)) protege contra a discriminação por religião ou crença, deficiência, idade, orientação sexual, origem racial ou étnica e sexo, desde a contratação. O [artigo 9 do RGPD](https://dsgvo-gesetz.de/art-9-dsgvo/) trata dados como saúde, religião, origem étnica e filiação sindical como uma categoria especial.

Quando um formulário faz qualquer uma dessas perguntas, Alex deixa o campo vazio e o lista em **“Preencha estes campos por conta própria antes de enviar”**, com o rótulo que o campo tem no formulário, como “Civilité” ou “Matricule”. Você digita essas respostas por conta própria, na janela do navegador, antes de clicar no botão de envio.

Por que não salvar tudo isso uma vez e preencher sempre? Porque são exatamente os dados que você menos gostaria de ver vazados, e os mais fáceis de sair errados sem que você perceba:

- **Números de documentos, dados bancários e datas de nascimento nunca são guardados.** Criamos Alex para nunca guardar números de documentos oficiais, dados de pagamento nem datas de nascimento, e isso não mudou nesta versão. Alex reconhece seu Matricule, um IBAN e os números de carteiras de identidade e passaportes pelo formato, pelos dígitos verificadores ou pelo nome ao lado, e nunca os guarda. O que Alex nunca guarda não pode vazar dos dados de Alex, e Alex nunca os preenche por você.
- **As respostas a perguntas sensíveis também nunca são guardadas.** Quando Alex reconhece que uma pergunta quer saber sua nacionalidade, seu estado civil, sua religião ou outro desses dados, Alex nunca salva sua resposta e nunca pede a um modelo de IA que a redija.
- **As respostas de igualdade de oportunidades dos EUA ficam nos formulários dos EUA.** Se você salvou respostas às perguntas de autoidentificação voluntária dos EUA, Alex só as usa em formulários de vagas que situa nos Estados Unidos. Quem responde a uma pergunta sobre seu gênero ou sua origem étnica num formulário em Luxemburgo é sempre você.

Os dados que Alex guarda ficam no seu computador, num banco de dados criptografado quando o seu sistema permite. Os modelos de IA veem marcadores como `{{phone.primary}}` no lugar dos seus dados de contato e endereços, e Alex coloca os valores reais no seu computador. A [página de privacidade desde a concepção](/privacy-by-design) explica como isso funciona.

## Alex continua nunca enviando sua candidatura

Nada nesta versão muda a regra mais importante: **Alex nunca envia uma candidatura.** Alex para antes do botão final (como “Envoyer”), mostra o que preencheu e de onde veio cada resposta, e lista o que você ainda precisa preencher. Você confere tudo na janela do navegador e clica no botão quando estiver tudo certo.

O agente de navegador também é opcional: Alex continua escrevendo seu currículo e sua carta de apresentação sob medida se você preferir preencher os formulários à mão.

## Ainda não conferido por alguém que mora em Luxemburgo

Montamos o suporte a Luxemburgo com fontes públicas: Elvinger Hoss, ADEM, ACD, UPU e RGPD. Cada fonte está listada no código de Alex, com a data em que a consultamos. Os rótulos em francês, alemão e inglês ainda não foram conferidos por alguém que mora em Luxemburgo e preenche esses formulários.

“Os dados deste país ainda não foram conferidos por alguém que more lá: Luxemburgo.” É por isso que Seus dados mostra essa observação quando Luxemburgo é o seu país de residência. Ao lado dela há um link **Informar um problema**. Ele abre o seu próprio aplicativo de e-mail com uma mensagem para nós; Alex em si não envia nada.

Se você mora em Luxemburgo e algo parece errado, conte para a gente. Um e-mail de uma linha com o rótulo do campo já ajuda.

## O que vem por aí

Luxemburgo não vem sozinho. Ele chega na mesma versão que a [Alemanha](/blog/alex-in-germany), a [Áustria](/blog/alex-in-austria), a [Suíça](/blog/alex-in-switzerland), [Liechtenstein](/blog/alex-in-liechtenstein) e a [Bélgica](/blog/alex-in-belgium), cada um com seu próprio post, então Alex agora funciona para candidaturas nos seis países. Desde o Alex 2.3.0, também funciona na França, em Mônaco, no Canadá, no Haiti, na Costa do Marfim e no Senegal, e mais países de língua francesa estão a caminho.

## Em resumo

Alex agora preenche formulários de candidatura em Luxemburgo com seu nome, e-mail, telefone, o salário que você pretende e sua rua, número, código postal e cidade, em francês, alemão ou inglês. Deixa para você o tratamento, os números de documentos, os dados bancários, a nacionalidade, o estado civil, a religião, a saúde, a foto, os contatos de emergência e a data de nascimento, e nunca guarda seus números de documentos, seus dados bancários nem sua data de nascimento. Alex continua nunca clicando no botão de envio.

[Baixe Alex](/download) para experimentar na sua próxima candidatura em Luxemburgo e leia como Alex mantém seus dados no seu computador na [página de privacidade desde a concepção](/privacy-by-design).

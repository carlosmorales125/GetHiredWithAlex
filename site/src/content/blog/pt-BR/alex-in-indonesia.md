---
title: O Alex agora funciona para vagas na Indonésia
description: O Alex agora preenche formulários de vagas indonésios em indonésio ou inglês, com seu endereço e o do seu KTP. Seu NIK e sua religião ficam com você.
date: 2026-12-17
author: Quanhex
tags:
  - privacidade
  - currículos
translationKey: alex-in-indonesia
translatedFrom:
  language: en
  hash: a2926d2b8148702b
draft: false
---

O Alex já conseguia escrever seu currículo e sua carta de apresentação em indonésio, mas preencher um formulário de candidatura indonésio era outra história. Os formulários indonésios costumam estar em indonésio, às vezes em inglês. Muitas vezes pedem dois endereços: onde você mora agora (alamat domisili) e o endereço da sua carteira de identidade (alamat sesuai KTP). E muitas vezes perguntam coisas que um formulário dos EUA nunca pergunta: seu NIK, sua religião (agama), seu local e data de nascimento (tempat, tanggal lahir), o nome da sua mãe (nama ibu kandung), e até sua altura e seu tipo sanguíneo.

Esta versão muda isso. O Alex agora sabe como os formulários de vagas indonésios são montados, preenche o que dá com os seus dados e devolve o resto para você de propósito. Este post explica o que funciona, o que o Alex deixa para você e por quê, e como você pode nos ajudar a acertar.

## O que funciona para candidaturas na Indonésia

**Seus dados, no formato indonésio.** Em Configurações, ou durante a primeira configuração, você pode escolher a Indonésia como seu país. Seus dados passa então a pedir o endereço do jeito que os endereços indonésios são escritos: a rua, a cidade, a província e o código postal. O Alex também confere os números de telefone e avisa quando um número não parece indonésio.

**Seu endereço e o endereço do seu KTP.** Muita gente na Indonésia mora em um lugar diferente do endereço que consta no KTP, e os formulários pedem os dois. Um guia do [SIAPkerja, a plataforma de empregos do Ministério do Trabalho](https://mamikos.com/info/cara-daftar-siapkerja-kemnaker-kry/?halaman=all), mostra a mesma coisa: um endereço igual ao do KTP e um endereço de residência que pode ser outro. Com a Indonésia como seu país, Seus dados ganha um segundo formulário, “Endereço do documento de identidade”, para quando os dois forem diferentes. Se forem iguais, basta marcar “Este é o endereço do meu documento de identidade” no seu endereço.

**O Alex sabe quando uma vaga é na Indonésia.** Quando você adiciona uma vaga, o Alex descobre o país pela localização do anúncio da vaga, como “Jakarta”, e pelo site e pelo idioma do formulário. Isso importa, porque o país da vaga decide como o Alex trata o formulário e o seu currículo.

**Rótulos de formulário em indonésio e inglês.** O Alex reconhece os campos de um formulário indonésio em indonésio e em inglês, inclusive abreviações como “No. HP” (número de celular) e “TTL” (tempat, tanggal lahir, local e data de nascimento).

**O que o Alex preenche.** Quando você escolhe “Preencha para mim”, o Alex preenche os campos para os quais tem uma resposta clara em Seus dados: seu nome completo, seu e-mail, seu número de celular e seu endereço, com a cidade, a província e o código postal. Um campo que pede o endereço do KTP recebe o endereço que você marcou como o da sua carteira de identidade, nunca o seu endereço de residência. Se você ainda não salvou um, o Alex pergunta. Ao lado de cada resposta, a revisão mostra de onde ela veio.

**Seu currículo, para uma vaga na Indonésia.** Os currículos exportados para uma vaga na Indonésia usam papel A4, a não ser que você tenha escolhido um tamanho do papel em Configurações. Algumas candidaturas indonésias ainda trazem foto e local e data de nascimento, como descreve o [guia da Cake sobre a biodata indonésia](https://www.cake.me/resources/resume/contoh-biodata-diri?locale=id). O Alex nunca guarda sua data de nascimento e deixa as duas coisas de fora, então a revisão avisa que, se você quiser colocá-las no currículo, é você quem as adiciona.

## O que o Alex deixa para você, e por quê

Algumas perguntas dos formulários indonésios tratam de quem você é, não do que você sabe fazer. O Alex não responde a elas por você:

- **Números de documentos:** seu NIK (o número do KTP) e os números do seu NPWP (registro fiscal), da carteira de família (KK), do BPJS, da carteira de motorista (SIM) e do passaporte. Seu NIK tem dezesseis dígitos que trazem o código da sua região e a sua data de nascimento, como [explica o Detik, citando o registro civil (Dukcapil)](https://news.detik.com/berita/d-8191210/mengenal-struktur-nik-ktp-dan-arti-di-balik-16-digit-kodenya). Uma pergunta como “Jenis SIM” (que tipo de carteira de motorista você tem) pergunta o que você tem, não o seu número, então o Alex a trata como uma pergunta comum.
- **O que o seu KTP diz sobre você:** o KTP traz sua religião, estado civil, tipo sanguíneo, local e data de nascimento e mais, como [descreve o Hukumonline com base na Lei 24/2013](https://www.hukumonline.com/klinik/a/apakah-ktp-merupakan-data-pribadi-yang-dilindungi-lt5c8b573e224de/). O Alex deixa religião, estado civil, gênero e nacionalidade para você.
- **Etnia (suku):** informar seu grupo étnico é escolha sua.
- **Seu corpo:** altura, peso e tipo sanguíneo. A [Lei de Proteção de Dados Pessoais da Indonésia, 27/2022](https://id.wikisource.org/wiki/Undang-Undang_Republik_Indonesia_Nomor_27_Tahun_2022) (artigo 4), considera dados de saúde um tipo específico de dado pessoal.
- **Família e nascimento:** os nomes da sua mãe e do seu pai, sua data de nascimento, sua idade e seu local de nascimento.

Quando um formulário pergunta qualquer uma dessas coisas, o Alex deixa o campo vazio e o lista em **“Preencha estes campos por conta própria antes de enviar”**, com o rótulo do próprio campo no formulário, como NIK ou Agama. Você digita essas respostas por conta própria, na janela do navegador, antes de clicar no botão de enviar.

Por que não salvar tudo uma vez e preencher sempre? Porque esses são justamente os dados que você menos gostaria de ver vazados, e os mais fáceis de errar sem perceber:

- **Números de documentos e datas de nascimento nunca são guardados.** O Alex nunca guardou números de documentos oficiais nem datas de nascimento, e isso não mudou para a Indonésia. O que o Alex nunca guarda não pode vazar dos dados do Alex, e o Alex nunca preenche esses dados por você.
- **Respostas a perguntas sensíveis também nunca são guardadas.** Quando o Alex reconhece que uma pergunta pede sua religião, o nome da sua mãe, sua altura ou outro desses pontos, o Alex nunca salva sua resposta e nunca pede a um modelo de IA que escreva uma.
- **Respostas de igualdade de oportunidades dos EUA ficam em formulários dos EUA.** Se você salvou respostas às perguntas voluntárias de autoidentificação dos EUA, o Alex as usa só em formulários de vagas que localiza nos Estados Unidos. A pergunta de gênero de um formulário indonésio é sempre você quem responde.

Os dados que o Alex guarda ficam no seu computador, em um banco de dados criptografado quando o seu sistema permite. Os modelos de IA veem marcadores como `{{phone.primary}}` em vez dos seus dados de contato e dos seus endereços, e o Alex coloca os valores reais no seu computador. A [página de privacidade desde a concepção](/privacy-by-design) explica como isso funciona.

## O Alex continua nunca enviando sua candidatura

Nada nesta versão muda a regra mais importante: **o Alex nunca envia uma candidatura.** O Alex para antes do botão final (como “Kirim”, enviar), mostra o que foi preenchido e de onde veio cada resposta, e lista o que você ainda precisa preencher por conta própria. Você confere tudo na janela do navegador e clica no botão quando quiser.

O agente do navegador também é opcional. Se você preferir preencher os formulários indonésios à mão, o Alex continua escrevendo seu currículo e sua carta de apresentação personalizados, e você mesmo os envia.

## Ainda não conferido por alguém na Indonésia

Criamos o suporte à Indonésia a partir de fontes públicas: a legislação indonésia sobre o KTP e sobre dados pessoais, o registro civil, a autoridade fiscal, o BPJS e guias de sites de vagas indonésios. Cada fonte está listada no código do Alex com a data em que a consultamos. Algumas dessas páginas não puderam ser lidas automaticamente, e os rótulos em indonésio ainda não foram conferidos por alguém que more na Indonésia e preencha esses formulários.

Por isso, Seus dados mostra uma nota quando a Indonésia é o seu país: “Os dados deste país ainda não foram conferidos por alguém que more lá: Indonésia.” Ao lado há um link **Informar um problema**. Ele abre o seu próprio app de e-mail com uma mensagem para nós; o Alex não envia nada.

Se você mora na Indonésia e algo parece errado, como um campo que o Alex não reconhece, um rótulo que o Alex lê errado ou uma pergunta que deveria ter ficado para você, conte para a gente. Um e-mail de uma linha com o rótulo do campo já ajuda.

## O que vem por aí

A Indonésia é o sexto país com que o Alex funciona, depois dos Estados Unidos, da Índia, do Japão, do Brasil e do Egito. Cada país novo chega na sua própria versão, pesquisado a partir das suas próprias fontes e anunciado aqui no blog. Planejamos adicionar o Vietnã em seguida.

## Em resumo

O Alex agora preenche formulários de candidatura indonésios com seu nome completo, e-mail, número de celular, seu endereço com a cidade, a província e o código postal, e o endereço do KTP a partir daquele que você marcou, em indonésio ou inglês. Deixa seu NIK e outros números de documentos, religião, etnia, estado civil, gênero, nacionalidade, altura, peso, tipo sanguíneo, os nomes dos seus pais e sua data e local de nascimento para você preencher por conta própria, e nunca guarda seus números de documentos nem sua data de nascimento. E continua nunca clicando no botão de enviar.

[Baixe o Alex](/download) para usar na sua próxima candidatura na Indonésia, e leia como o Alex mantém seus dados no seu computador na [página de privacidade desde a concepção](/privacy-by-design).

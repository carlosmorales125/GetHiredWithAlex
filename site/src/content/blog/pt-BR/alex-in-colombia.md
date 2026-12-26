---
title: Alex agora preenche candidaturas para vagas na Colômbia
description: 'Alex preenche formulários colombianos: barrio, municipio e departamento. Sua cédula, sua EPS e outros dados pessoais ficam com você.'
date: 2026-12-24
author: Quanhex
tags:
  - privacidade
  - currículos
translationKey: alex-in-colombia
translatedFrom:
  language: en
  hash: 7b52c7e1ea9233e3
draft: false
---

Alex já escrevia sua hoja de vida (o currículo) e sua carta de apresentação em espanhol, mas preencher um formulário de candidatura colombiano ainda era tarefa sua. Esses formulários pedem mais do que um formulário americano: o tipo e o número de documento, o barrio, o municipio e o departamento e, muitas vezes, a EPS, o fundo de pensão, o RH e o estrato.

Esta versão muda isso. Alex preenche o que seus dados respondem e devolve o resto para você, de propósito. Veja o que funciona, o que fica com você e por quê, e como você pode ajudar.

## O que funciona nas candidaturas para a Colômbia

**Seus dados, com a Colômbia como país de residência.** Em Configurações, ou na configuração inicial, você pode escolher a Colômbia como o país onde mora. A partir daí, Alex avisa quando um número de telefone não parece colombiano e pede o endereço com barrio, cidade, departamento e código postal.

**Alex sabe quando uma vaga é na Colômbia.** Alex descobre o país de uma vaga pelo local do anúncio, como "Bogotá", "Medellín" ou "Bucaramanga, Santander". "CO" também é a sigla do Colorado, então "Bogotá, CO" é Colômbia e "Denver, CO" são os Estados Unidos. Alguns nomes, como Cartagena ou Armenia, também são lugares em outros países: sem nada ao lado, Alex não tenta adivinhar.

**Seu endereço, como se escreve na Colômbia.** "Carrera 7 # 71-21, Apto 502" vai para "Dirección" exatamente como você digitou. "Barrio" vem de Seus dados, "Municipio" recebe sua cidade e "Departamento" recebe seu departamento, como Antioquia, não o número do apartamento.

**O que mais Alex preenche.** Quando você escolhe "Preencha para mim", Alex preenche nomes, sobrenomes, e-mail, celular e o salário que você quer. Um campo sobre o salário atual ou o último é você quem responde; Alex nunca coloca ali o salário pretendido. Ao lado de cada resposta, a revisão mostra de onde ela veio.

**Sua hoja de vida.** Os currículos exportados para uma vaga na Colômbia usam papel Carta, o tamanho [indicado para a Colômbia nos dados regionais do Unicode](https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-core/supplemental/measurementData.json), a menos que você tenha escolhido outro tamanho em Configurações. Os conselhos sobre a foto variam: [El Colombiano](https://www.elcolombiano.com/empleos/contenidos/como-debe-hacer-una-hoja-de-vida-efectiva-para-encontrar-empleo-FO28405770) diz que ela nem sempre é necessária, mas pode ser incluída, enquanto um headhunter citado pelo [Portafolio](https://www.portafolio.co/economia/empleo/este-es-el-secreto-de-una-buena-hoja-de-vida-627721) recomenda deixá-la de fora. Alex deixa a foto de fora, e a revisão lembra você de adicioná-la por conta própria se o empregador esperar por ela. Alex não preenche o Formato Único de Hoja de Vida, exigido para empregos públicos.

## O que Alex deixa com você, e por quê

- **Números de documentos e dados bancários:** sua cédula de ciudadanía ou de extranjería, tarjeta de identidad, PPT, NIT ou RUT, os números do passaporte, da libreta militar e da carteira de motorista, onde e quando seu documento foi emitido, e sua conta bancária.
- **Quem você é:** gênero, nacionalidade, etnia, religião, política, filiação sindical e orientação sexual.
- **Sua saúde e sua família:** seu RH, uma deficiência, gravidez, data e local de nascimento, idade, estado civil e filhos.
- **Sua situação:** sua EPS, fundo de pensão, ARL e caja de compensación, seu estrato, se você é vítima do conflito armado, relatórios de crédito, antecedentes criminais e serviço militar.

A lei colombiana trata muitos desses dados com cuidado. A [Ley 1581 de 2012](https://normograma.dian.gov.co/dian/compilacion/docs/ley_1581_2012.htm) considera sensíveis os dados sobre origem étnica, política, religião, filiação sindical, saúde e vida sexual, e o [Decreto 1377 de 2013](https://normograma.dian.gov.co/dian/compilacion/docs/decreto_1377_2013.htm) diz que nada pode ser condicionado ao fornecimento deles. A [Ley 2114 de 2021](https://normograma.mintic.gov.co/mintic/compilacion/docs/ley_2114_2021.htm) proíbe testes de gravidez como requisito para um emprego e perguntas de entrevista sobre planos de ter filhos. O resto da lista é uma regra de Alex.

Quando um formulário pergunta qualquer um desses itens, Alex deixa o campo vazio e põe esse campo na lista **"Preencha estes campos por conta própria antes de enviar"**, com o rótulo do próprio formulário. Você digita essas respostas na janela do navegador.

Criamos Alex para nunca guardar números de documentos oficiais, dados de pagamento nem datas de nascimento. Não encontramos fonte de nenhum dígito verificador para a cédula, e os dez dígitos dela parecem um número de telefone, então Alex a reconhece pelo nome: "CC 1.023.456.789" nunca é guardado, enquanto os mesmos dígitos sozinhos parecem um número qualquer. Um NIT escrito com o dígito verificador depois de um hífen é reconhecido por si só.

Os dados que Alex guarda ficam no seu computador, em um banco de dados criptografado quando o sistema permite. Os modelos de IA veem marcadores no lugar dos seus contatos e do seu endereço. A [página de privacidade desde a concepção](/privacy-by-design) explica como isso funciona.

## Alex continua nunca enviando sua candidatura

**Alex nunca envia uma candidatura.** Alex para antes do botão final (como "Enviar hoja de vida" ou "Postularme"), mostra o que foi preenchido e lista o que ficou para você. Você clica no botão de envio quando quiser. O agente de navegador também é opcional: você pode se candidatar à mão com os documentos que Alex escreve.

## Ainda não conferido por alguém na Colômbia

Montamos o suporte à Colômbia com fontes públicas, como as leis acima e a regra da DIAN para o dígito verificador do NIT. Cada uma está registrada no código de Alex com a data em que a lemos. Ninguém que more na Colômbia e preencha esses formulários conferiu os rótulos ainda.

Por isso, Seus dados mostra um aviso quando a Colômbia é seu país de residência, com o link **Informar um problema**. Ele abre seu próprio app de e-mail com uma mensagem para nós; Alex não envia nada. Um e-mail de uma linha com o rótulo do campo já ajuda.

## O que vem por aí

Alex agora também funciona em candidaturas de emprego na [Espanha](/blog/alex-in-spain), no [México](/blog/alex-in-mexico), na [Argentina](/blog/alex-in-argentina), no [Chile](/blog/alex-in-chile) e no [Peru](/blog/alex-in-peru), todos na mesma versão, e já funcionava na [Guiné Equatorial](/blog/alex-in-equatorial-guinea). Desde a versão 2.2.0, o Alex também funciona em El Salvador, em Honduras, na Nicarágua, no Panamá, no Paraguai e na Venezuela.

## Resumindo

Alex agora preenche formulários de emprego colombianos com seu nome, e-mail, celular, o salário que você quer e o endereço com barrio, municipio e departamento. A cédula, o NIT, a EPS, o RH, o estrato e outras respostas pessoais ficam com você, e Alex nunca clica no botão de envio.

[Baixe Alex](/download) e experimente na sua próxima candidatura na Colômbia. Na [página de privacidade desde a concepção](/privacy-by-design), veja como Alex mantém seus dados no seu computador.

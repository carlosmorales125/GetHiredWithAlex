---
title: Alex já preenche candidaturas de emprego na Colômbia
description: 'Alex preenche formulários colombianos: barrio, municipio e departamento. A cédula, a EPS e outros dados pessoais ficam consigo.'
date: 2026-12-24
author: Quanhex
tags:
  - privacidade
  - currículos
translationKey: alex-in-colombia
translatedFrom:
  language: en
  hash: 7cfd229d43e40442
draft: false
---

Alex já escrevia a sua hoja de vida (o currículo) e a sua carta de apresentação em espanhol, mas o formulário de candidatura colombiano continuava por sua conta. Estes formulários pedem mais do que um formulário norte-americano: o tipo e o número de documento, o barrio, o municipio e o departamento e, muitas vezes, a EPS, o fundo de pensões, o RH e o estrato.

Com esta versão, isso muda. Alex preenche aquilo a que os seus dados respondem e devolve-lhe o resto de propósito. Saiba o que já funciona, o que fica a seu cargo e porquê, e como pode ajudar.

## O que funciona nas candidaturas na Colômbia

**Os seus dados, com a Colômbia como país de residência.** Nas Definições, ou durante a primeira configuração, pode escolher a Colômbia como o país onde vive. A partir daí, Alex avisa quando um número de telefone não parece colombiano e pede a morada com o barrio, a cidade, o departamento e o código postal.

**Alex reconhece quando uma vaga é na Colômbia.** Alex deduz o país de uma vaga a partir do local indicado no anúncio, como «Bogotá», «Medellín» ou «Bucaramanga, Santander». «CO» é também a sigla do Colorado, por isso «Bogotá, CO» é a Colômbia e «Denver, CO» são os Estados Unidos. Alguns nomes, como Cartagena ou Armenia, são também lugares noutros países: sem nada ao lado, Alex não tenta adivinhar.

**A sua morada, como se escreve na Colômbia.** «Carrera 7 # 71-21, Apto 502» vai para «Dirección» tal como a escreveu. «Barrio» vem de Os seus dados, «Municipio» recebe a sua cidade e «Departamento» recebe o seu departamento, como Antioquia, e não o número do apartamento.

**O que mais Alex preenche.** Quando escolhe «Preencher por mim», Alex preenche os nomes próprios, os apelidos, o e-mail, o telemóvel e a remuneração pretendida. Um campo sobre o salário atual ou o último é para responder por si; Alex nunca lá coloca o valor que pretende. Ao lado de cada resposta, a revisão indica de onde veio.

**A sua hoja de vida.** Os currículos exportados para uma vaga na Colômbia usam papel Carta, o formato [indicado para a Colômbia nos dados regionais do Unicode](https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-core/supplemental/measurementData.json), salvo se tiver escolhido outro formato nas Definições. Os conselhos sobre a fotografia divergem: [El Colombiano](https://www.elcolombiano.com/empleos/contenidos/como-debe-hacer-una-hoja-de-vida-efectiva-para-encontrar-empleo-FO28405770) diz que nem sempre é necessária, mas que pode ser incluída, enquanto um recrutador citado pelo [Portafolio](https://www.portafolio.co/economia/empleo/este-es-el-secreto-de-una-buena-hoja-de-vida-627721) aconselha a deixá-la de fora. Alex deixa-a de fora, e a revisão lembra-lhe que deve acrescentá-la manualmente se o empregador a esperar. Alex não preenche o Formato Único de Hoja de Vida que os empregos públicos pedem.

## O que Alex deixa a seu cargo, e porquê

- **Números de identificação e dados bancários:** a cédula de ciudadanía ou de extranjería, a tarjeta de identidad, o PPT, o NIT ou RUT, os números do passaporte, da libreta militar e da carta de condução, onde e quando o seu documento foi emitido, e a sua conta bancária.
- **Quem é:** o género, a nacionalidade, a etnia, a religião, a política, a filiação sindical e a orientação sexual.
- **A sua saúde e a sua família:** o RH, uma deficiência, a gravidez, a data e o local de nascimento, a idade, o estado civil e os filhos.
- **A sua situação:** a EPS, o fundo de pensões, a ARL e a caja de compensación, o estrato, se é vítima do conflito armado, os relatórios de crédito, o registo criminal e o serviço militar.

A lei colombiana trata muitos destes dados com cuidado. A [Ley 1581 de 2012](https://normograma.dian.gov.co/dian/compilacion/docs/ley_1581_2012.htm) considera sensíveis os dados sobre origem étnica, política, religião, filiação sindical, saúde e vida sexual, e o [Decreto 1377 de 2013](https://normograma.dian.gov.co/dian/compilacion/docs/decreto_1377_2013.htm) diz que nada pode ficar condicionado ao fornecimento desses dados. A [Ley 2114 de 2021](https://normograma.mintic.gov.co/mintic/compilacion/docs/ley_2114_2021.htm) proíbe os testes de gravidez como requisito para um emprego e as perguntas de entrevista sobre planos de ter filhos. O resto da lista é uma regra de Alex.

Quando um formulário pergunta alguma destas coisas, Alex deixa o campo vazio e inclui-o em **«Preencha estes campos pessoalmente antes de submeter»**, com o rótulo do próprio formulário. Essas respostas são escritas por si, na janela do navegador.

Criámos Alex para nunca guardar números de documentos oficiais, dados de pagamento nem datas de nascimento. Não encontrámos fonte para nenhum dígito de controlo da cédula, e os seus dez algarismos parecem um número de telefone, por isso Alex reconhece-a pelo nome: «CC 1.023.456.789» nunca é guardado, enquanto os mesmos algarismos sozinhos parecem um número qualquer. Um NIT escrito com o dígito de controlo depois de um hífen é reconhecido por si só.

Os dados que Alex guarda ficam no seu computador, numa base de dados cifrada sempre que o sistema o permite. Os modelos de IA veem marcadores em vez dos seus contactos e da sua morada. A [página de privacidade desde a conceção](/privacy-by-design) explica como funciona.

## Alex continua a nunca enviar a candidatura

**Alex nunca submete uma candidatura.** Alex para antes do botão final (como «Enviar hoja de vida» ou «Postularme»), mostra o que foi preenchido e indica o que ficou para si. Carregue no botão de envio quando quiser. O agente de navegação também é opcional: pode candidatar-se à mão com os documentos que Alex escreve.

## Ainda não verificado por alguém na Colômbia

O suporte para a Colômbia foi construído a partir de fontes públicas, como as leis acima e a regra da DIAN para o dígito de controlo do NIT. Cada uma está registada no código de Alex com a data em que a lemos. Ninguém que viva na Colômbia e preencha estes formulários verificou ainda os rótulos.

É por isso que Os seus dados mostram uma nota quando a Colômbia é o seu país de residência, com uma ligação **Comunicar um problema**, que abre a sua própria aplicação de e-mail com uma mensagem para nós; Alex não envia nada. Um e-mail de uma linha com o rótulo do campo já ajuda.

## O que vem a seguir

Alex funciona agora também para candidaturas de emprego em [Espanha](/blog/alex-in-spain), no [México](/blog/alex-in-mexico), na [Argentina](/blog/alex-in-argentina), no [Chile](/blog/alex-in-chile) e no [Peru](/blog/alex-in-peru), todos na mesma versão, e já funcionava na [Guiné Equatorial](/blog/alex-in-equatorial-guinea). Desde a versão 2.2.0, o Alex também funciona em El Salvador, nas Honduras, na Nicarágua, no Panamá, no Paraguai e na Venezuela.

## Em resumo

Alex preenche agora formulários de emprego colombianos com o seu nome, e-mail, telemóvel, remuneração pretendida e morada, com o barrio, o municipio e o departamento. A cédula, o NIT, a EPS, o RH, o estrato e outras respostas pessoais ficam consigo, e Alex nunca carrega no botão de envio.

[Transfira Alex](/download) para a sua próxima candidatura na Colômbia, e leia na [página de privacidade desde a conceção](/privacy-by-design) como Alex mantém os seus dados no seu computador.

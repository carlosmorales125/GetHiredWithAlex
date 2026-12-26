---
title: Alex agora preenche candidaturas para vagas no Peru
description: Alex preenche formulários de emprego peruanos, com distrito e departamento. Seu DNI, seu RUC e outros dados pessoais ficam com você.
date: 2026-12-24
author: Quanhex
tags:
  - privacidade
  - currículos
translationKey: alex-in-peru
translatedFrom:
  language: en
  hash: 6112538c23e757a1
draft: false
---

Alex já escrevia seu currículo e sua carta de apresentação em espanhol, mas preencher um formulário de candidatura peruano ainda era tarefa sua. Esses formulários pedem o DNI, um endereço em três níveis (distrito, provincia e departamento), o sistema de previdência e, muitas vezes, seu último salário ao lado do salário que você quer.

Esta versão muda isso. Alex preenche o que seus dados respondem e devolve o resto para você, de propósito. Veja o que funciona, o que fica com você e por quê, e como você pode ajudar.

## O que funciona nas candidaturas para o Peru

**Seus dados, com o Peru como país de residência.** Em Configurações, ou na configuração inicial, você pode escolher o Peru como o país onde mora. A partir daí, Alex avisa quando um número de telefone não parece peruano e pede o endereço com distrito, cidade, departamento e código postal.

**Alex sabe quando uma vaga é no Peru.** Alex descobre o país de uma vaga pelo local do anúncio, como "Lima", "Arequipa" ou "Trujillo, Perú", e pelos sites cujo endereço termina em `.pe`. "Lima, Ohio" continua sendo Estados Unidos. "Trujillo" sozinho é um lugar em vários países, então Alex não tenta adivinhar.

**Distrito e departamento, nunca trocados.** "Dirección" recebe rua e número, "Distrito" recebe seu distrito e "Departamento", seu departamento. Seus dados não guarda a provincia, então Alex pergunta a você em vez de colocar o departamento. Se você não salvou seu distrito, Alex também pergunta, e nunca o deduz da sua rua.

**O salário que você quer, não o que você tinha.** "Pretensión salarial" recebe o salário que você quer, tirado de Seus dados. Um campo sobre o salário atual ou o último, como "Última remuneración", é sempre perguntado a você.

**O que mais Alex preenche.** Quando você escolhe "Preencha para mim", Alex preenche nomes, sobrenomes, e-mail e celular. Ao lado de cada resposta, a revisão mostra de onde ela veio.

**Seu currículo.** Os currículos exportados para uma vaga no Peru usam [papel A4](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), a menos que você tenha escolhido outro tamanho em Configurações. Não encontramos nenhuma fonte confiável sobre os empregadores no Peru esperarem ou não foto ou data de nascimento, então a revisão não mostra nenhum aviso, e Alex deixa as duas de fora.

## O que Alex deixa com você, e por quê

- **Números de documentos e dados bancários:** seu DNI, carné de extranjería, RUC, os números do passaporte e da carteira de motorista (brevete), seu código de previdência (CUSPP), e sua conta bancária ou CCI.
- **Quem você é:** gênero, nacionalidade, etnia, religião, política, filiação sindical e orientação sexual.
- **Sua saúde e sua família:** uma deficiência ou seu cartão do CONADIS, tipo sanguíneo, gravidez, data e local de nascimento, idade, estado civil e filhos.
- **Sua situação:** seu sistema de previdência (AFP ou ONP), relatórios de crédito, antecedentes policiais e criminais, e serviço militar.

Aqui, a lei peruana está do seu lado. A [Ley 26772](https://faolex.fao.org/docs/pdf/per201903.pdf) diz que uma oferta de emprego não pode ter requisitos que discriminem por raça, sexo, religião, opinião, origem, condição econômica, política, estado civil ou idade, entre outros motivos. [El Peruano](https://elperuano.pe/noticia/310203-buscas-empleo-conoce-que-preguntas-pueden-vulnerar-tus-derechos-en-una-entrevista-laboral) traz a recomendação da inspeção do trabalho de que entrevistadores não perguntem sobre filhos, estado civil, origem, religião, idade ou deficiência. E a [Ley 29733](https://faolex.fao.org/docs/pdf/per170923.pdf) inclui sua renda entre os dados sensíveis, junto com saúde, origem e crenças. O resto da lista é uma regra de Alex.

Quando um formulário pergunta qualquer um desses itens, Alex deixa o campo vazio e põe esse campo na lista **"Preencha estes campos por conta própria antes de enviar"**, com o rótulo do próprio formulário. Você digita essas respostas na janela do navegador.

Criamos Alex para nunca guardar números de documentos oficiais, dados de pagamento nem datas de nascimento. Os oito dígitos de um DNI se parecem com muitos outros números, então Alex o reconhece pelo nome: "DNI 45678912" nunca é guardado, enquanto os mesmos dígitos sozinhos parecem um número qualquer. O RUC de uma pessoa, que contém o DNI, é reconhecido por si só pelo dígito verificador.

Os dados que Alex guarda ficam no seu computador, em um banco de dados criptografado quando o sistema permite. Os modelos de IA veem marcadores no lugar dos seus contatos e do seu endereço. A [página de privacidade desde a concepção](/privacy-by-design) explica como isso funciona.

## Alex continua nunca enviando sua candidatura

**Alex nunca envia uma candidatura.** Alex para antes do botão final (como "Postular" ou "Enviar"), mostra o que foi preenchido e lista o que ficou para você. Você clica no botão de envio quando quiser. O agente de navegador também é opcional: você pode se candidatar à mão com os documentos que Alex escreve.

## Ainda não conferido por alguém no Peru

Montamos o suporte ao Peru com fontes públicas, como as leis acima e a lista de tipos de documento da autoridade tributária. Cada uma está registrada no código de Alex com a data em que a lemos. Não encontramos nenhum texto oficial sobre o dígito verificador do RUC, então Alex usa a regra de uma biblioteca de código aberto muito usada. Ninguém que more no Peru e preencha esses formulários conferiu os rótulos ainda.

Por isso, Seus dados mostra um aviso quando o Peru é seu país de residência, com o link **Informar um problema**. Ele abre seu próprio app de e-mail com uma mensagem para nós; Alex não envia nada. Um e-mail de uma linha com o rótulo do campo já ajuda.

## O que vem por aí

Alex agora também funciona em candidaturas de emprego na [Espanha](/blog/alex-in-spain), no [México](/blog/alex-in-mexico), na [Argentina](/blog/alex-in-argentina), no [Chile](/blog/alex-in-chile) e na [Colômbia](/blog/alex-in-colombia), todos na mesma versão, e já funcionava na [Guiné Equatorial](/blog/alex-in-equatorial-guinea). Desde a versão 2.2.0, o Alex também funciona em El Salvador, em Honduras, na Nicarágua, no Panamá, no Paraguai e na Venezuela.

## Resumindo

Alex agora preenche formulários de emprego peruanos com seu nome, e-mail, celular, o salário que você quer e o endereço com distrito e departamento. A provincia e o último salário são perguntados a você. O DNI, o RUC, os dados de previdência e outras respostas pessoais ficam com você, e Alex nunca clica no botão de envio.

[Baixe Alex](/download) e experimente na sua próxima candidatura no Peru. Na [página de privacidade desde a concepção](/privacy-by-design), veja como Alex mantém seus dados no seu computador.

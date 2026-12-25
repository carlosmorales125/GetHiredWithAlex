---
title: Alex agora preenche candidaturas para vagas no Uruguai
description: Alex preenche formulários uruguaios em espanhol ou inglês, com departamento e apto. Sua cédula, sua credencial e seus dados de saúde ficam com você.
date: 2026-12-25
author: Quanhex
tags:
  - privacidade
  - currículos
translationKey: alex-in-uruguay
translatedFrom:
  language: en
  hash: fa0316695f2f36f9
draft: false
---

Alex já escrevia seu currículo e sua carta de apresentação em espanhol, mas preencher um formulário de candidatura uruguaio ainda era tarefa sua. Esses formulários podem pedir a cédula e a credencial cívica, um endereço com número da porta, apto. e departamento, e a mutualista (o prestador de saúde) ou o carné de salud.

Esta versão muda isso. Alex preenche o que seus dados respondem e devolve o resto para você, de propósito. Veja o que funciona, o que fica com você e por quê, e como você pode ajudar.

## O que funciona nas candidaturas para o Uruguai

**Seus dados, com o Uruguai como país de residência.** Em Configurações, ou na configuração inicial, você pode escolher o Uruguai como o país onde mora. A partir daí, Alex avisa quando um número de telefone não parece uruguaio e pede o endereço com número da porta, barrio, cidade, departamento e código postal.

**Alex sabe quando uma vaga é no Uruguai.** Alex descobre o país de uma vaga pelo local do anúncio, como "Montevideo", "Punta del Este" ou "Salto, Uruguay", e pelos sites cujo endereço termina em `.uy`. Vários departamentos têm o mesmo nome de outros lugares. "Florida" sozinho poderia ser o estado americano, e "San José", a capital da Costa Rica, então Alex não tenta adivinhar.

**Um departamento é um departamento.** Na Argentina e no Chile, "Departamento" num formulário é um apartamento. No Uruguai, é onde você mora, como Canelones ou Maldonado, e é assim que Alex preenche. Seu apartamento vai em "Apto.".

**Cada parte do endereço no seu lugar.** "Calle" recebe sua rua, "Número de puerta" recebe o número da porta, "Barrio" recebe seu barrio e "Localidad", sua cidade ou povoado.

**O salário que você quer, não o que você tinha.** "Pretensión salarial" recebe o salário que você quer, tirado de Seus dados. Um campo sobre o salário atual ou o último, como "Sueldo actual", nunca é preenchido com esse valor.

**O que mais Alex preenche.** Quando você escolhe "Preencha para mim", Alex preenche nomes, sobrenomes, e-mail e celular. Ao lado de cada resposta, a revisão mostra de onde ela veio.

**Seu currículo.** Os currículos exportados para uma vaga no Uruguai usam papel A4, a menos que você tenha escolhido outro tamanho em Configurações. Um [currículo de exemplo no site do governo](https://www.gub.uy/node/338) traz a data de nascimento e diz que uma foto recente é opcional. Alex deixa as duas de fora, e a revisão lembra você de adicioná-las por conta própria se o empregador esperar por elas.

## O que Alex deixa com você, e por quê

- **Números de documentos e dados bancários:** sua cédula de identidad, credencial cívica, RUT, os números do passaporte e da carteira de motorista, e sua conta bancária.
- **Quem você é:** gênero, nacionalidade, etnia, religião, política, filiação sindical e orientação sexual.
- **Sua saúde e sua família:** uma deficiência, gravidez, sua mutualista ou outro prestador de saúde, seu carné de salud, data e local de nascimento, idade, estado civil e filhos.
- **Sua situação:** seus dados do BPS e da AFAP, antecedentes criminais, serviço militar e se você foi vítima de um crime violento.

Em muitos desses pontos, a lei uruguaia está do seu lado. A [Ley 16.045](https://www.impo.com.uy/bases/leyes/16045-1989) proíbe a discriminação por sexo no trabalho, inclusive nos anúncios de vagas, na seleção e na contratação. A [Ley 18.868](https://www.impo.com.uy/bases/leyes/18868-2011) diz que um empregador não pode pedir um teste de gravidez, nem uma declaração de que você não está grávida, para selecionar ou contratar você. E a [Ley 18.331](https://www.impo.com.uy/bases/leyes/18331-2008) diz que ninguém pode ser obrigado a fornecer dados sensíveis, que incluem saúde, origem étnica, religião, política e filiação sindical.

Algumas perguntas estão ali por um bom motivo. A [Ley 19.691](https://www.impo.com.uy/bases/leyes/19691-2018) pede que empregadores privados com 25 ou mais trabalhadores permanentes contratem pessoas com deficiência, então um formulário pode perguntar sobre isso. Responder ou não é decisão sua, e por isso Alex também deixa essa pergunta com você. O mesmo vale para o [carné de salud](https://www.gub.uy/tramites/carne-salud), o exame médico que avalia sua aptidão para o trabalho: Alex não responde se o seu está válido.

Quando um formulário pergunta qualquer um desses itens, Alex deixa o campo vazio e põe esse campo na lista **"Preencha estes campos por conta própria antes de enviar"**, com o rótulo do próprio formulário. Você digita essas respostas na janela do navegador.

## Como Alex reconhece uma cédula

Criamos Alex para nunca guardar números de documentos oficiais, dados de pagamento nem datas de nascimento. Uma cédula uruguaia termina com um dígito verificador depois de um hífen, como 1.234.567-2. Quando está escrita assim, Alex a reconhece por si só e nunca a guarda.

Oito dígitos seguidos são outra história: um telefone fixo no Uruguai também tem oito dígitos. Eles só contam como cédula quando algo por perto diz isso, como "C.I." ou "Cédula de identidad". A credencial cívica, três letras e um número, também é reconhecida pelo nome.

Os dados que Alex guarda ficam no seu computador, em um banco de dados criptografado quando o sistema permite. Os modelos de IA veem marcadores no lugar dos seus contatos e do seu endereço. A [página de privacidade desde a concepção](/privacy-by-design) explica como isso funciona.

## Alex continua nunca enviando sua candidatura

**Alex nunca envia uma candidatura.** Alex para antes do botão final (como "Postular" ou "Enviar postulación"), mostra o que foi preenchido e lista o que ficou para você. Você clica no botão de envio quando quiser. O agente de navegador também é opcional: você pode se candidatar à mão com os documentos que Alex escreve.

## Ainda não conferido por alguém no Uruguai

Montamos o suporte ao Uruguai com fontes públicas, como as leis acima e o currículo de exemplo do próprio governo. Cada uma está registrada no código de Alex com a data em que a lemos. Um decreto diz que a cédula tem um dígito verificador, mas não explica por completo como calculá-lo, então Alex usa a regra de uma biblioteca de código aberto. Ninguém que more no Uruguai e preencha esses formulários conferiu os rótulos ainda.

Por isso, Seus dados mostra um aviso quando o Uruguai é seu país de residência, com o link **Informar um problema**. Ele abre seu próprio app de e-mail com uma mensagem para nós; Alex não envia nada. Um e-mail de uma linha com o rótulo do campo já ajuda.

## O que vem por aí

Esta versão também adiciona o [Equador](/blog/alex-in-ecuador), a [Guatemala](/blog/alex-in-guatemala), a [Costa Rica](/blog/alex-in-costa-rica), a [Bolívia](/blog/alex-in-bolivia) e a [República Dominicana](/blog/alex-in-dominican-republic), cada país com seu próprio post. Alex já funcionava em candidaturas de emprego na [Espanha](/blog/alex-in-spain), no [México](/blog/alex-in-mexico), na [Argentina](/blog/alex-in-argentina), no [Chile](/blog/alex-in-chile), na [Colômbia](/blog/alex-in-colombia) e no [Peru](/blog/alex-in-peru). Desde a versão 2.2.0, o Alex também funciona em El Salvador, em Honduras, na Nicarágua, no Panamá, no Paraguai e na Venezuela.

## Resumindo

Alex agora preenche formulários de emprego uruguaios com seu nome, e-mail, celular, o salário que você quer e o endereço com apto. e departamento. A cédula, a credencial cívica, o prestador de saúde e outras respostas pessoais ficam com você, e Alex nunca clica no botão de envio.

[Baixe Alex](/download) e experimente na sua próxima candidatura no Uruguai. Na [página de privacidade desde a concepção](/privacy-by-design), veja como Alex mantém seus dados no seu computador.

---
title: Alex agora preenche candidaturas para vagas no Equador
description: Alex preenche formulários equatorianos em espanhol ou inglês, com provincia e cidade. Sua cédula, seu RUC e outros dados pessoais ficam com você.
date: 2026-12-25
author: Quanhex
tags:
  - privacidade
  - currículos
translationKey: alex-in-ecuador
translatedFrom:
  language: en
  hash: f362569eaa7bdecf
draft: false
---

Alex já escrevia sua hoja de vida (o currículo) e sua carta de apresentação em espanhol, mas preencher um formulário de candidatura equatoriano ainda era tarefa sua. Esses formulários pedem a cédula, um endereço com provincia, cantón e parroquia e, muitas vezes, quantas pessoas dependem de você ou se você tem dívidas.

Esta versão muda isso. Alex preenche o que seus dados respondem e devolve o resto para você, de propósito. Veja o que funciona, o que fica com você e por quê, e como você pode ajudar.

## O que funciona nas candidaturas para o Equador

**Seus dados, com o Equador como país de residência.** Em Configurações, ou na configuração inicial, você pode escolher o Equador como o país onde mora. A partir daí, Alex avisa quando um número de telefone não parece equatoriano e pede o endereço com barrio, cidade, provincia e código postal.

**Alex sabe quando uma vaga é no Equador.** Alex descobre o país de uma vaga pelo local do anúncio, como "Quito", "Guayaquil" ou "Cuenca, Azuay", e pelos sites cujo endereço termina em `.ec`. "Cuenca" sozinha também é uma cidade da Espanha, então Alex não tenta adivinhar, a não ser que o próprio site seja equatoriano.

**Cada parte do endereço no seu lugar.** "Calle principal" recebe rua e número, "Provincia" recebe sua provincia e "Ciudad", sua cidade. Seus dados não guarda o cantón, a parroquia nem a rua transversal ("Calle secundaria"), então Alex deixa esses campos com você em vez de preenchê-los com outra coisa. "Departamento" é o seu apartamento.

**O salário que você quer, não o que você tinha.** "Aspiración salarial" recebe o salário que você quer, tirado de Seus dados. Um campo sobre o salário atual ou o último nunca é preenchido com esse valor.

**O que mais Alex preenche.** Quando você escolhe "Preencha para mim", Alex preenche nomes, sobrenomes, e-mail e celular. Um "Teléfono convencional" é um telefone fixo, então seu celular não vai ali. Ao lado de cada resposta, a revisão mostra de onde ela veio.

**Sua hoja de vida.** Os currículos exportados para uma vaga no Equador usam papel A4, a menos que você tenha escolhido outro tamanho em Configurações. O jornal [Primicias](https://www.primicias.ec/revistagestion/tu-dinero/hoja-vida-exitosa-abra-puertas-99996/) diz que a foto é opcional e sugere deixar de fora o estado civil e os filhos. Alex deixa de fora sua foto e sua data de nascimento, e a revisão não mostra nenhum aviso sobre elas.

## O que Alex deixa com você, e por quê

- **Números de documentos e dados bancários:** sua cédula, seu RUC, os números do passaporte e da carteira de motorista, e sua conta bancária.
- **Quem você é:** gênero, nacionalidade, etnia, religião, política, filiação sindical e orientação sexual.
- **Sua saúde e sua família:** uma deficiência ou seu cartão de pessoa com deficiência (o carné del CONADIS), tipo sanguíneo, gravidez, data e local de nascimento, idade, estado civil, filhos e cargas familiares (dependentes).
- **Sua situação:** sua filiação ao IESS, dívidas e relatórios de crédito, antecedentes policiais e criminais, sua libreta militar e seu certificado de votación.

Essas perguntas aparecem mesmo. O [formulário de candidatura](https://www.jep.coop/documents/20182/41979/Solicitud-Empleo.pdf/5e534d24-cf9a-48ce-8925-a47efd9d21bc) de uma cooperativa, de 2019, pergunta seu estado civil, quantos dependentes você tem, quanto você deve e se você tem o cartão do CONADIS.

Em algumas delas, a lei equatoriana está do seu lado. O [Código del Trabajo](https://faolex.fao.org/docs/pdf/ecu213857.pdf) (artigo 79) diz que trabalho igual recebe salário igual, sejam quais forem sua idade, sexo, etnia, religião, política, orientação sexual, saúde ou deficiência. Segundo o escritório de advocacia [NMS](https://nmslaw.com.ec/blog/2025/08/25/normativa-discriminacion-violencia-acoso-laboral-ecuador/), uma portaria de 2025 do ministério do trabalho diz que empregadores privados não podem pedir aos candidatos testes de gravidez ou de HIV, informações sindicais nem fotografias. E a [lei de proteção de dados](https://procuraduria.utpl.edu.ec/sitios/documentos/NormativasPublicas/Ley%20de%20Org%C3%A1nica%20de%20Protecci%C3%B3n%20de%20Datos.pdf) inclui saúde, etnia, religião e política entre os dados sensíveis. O resto da lista é uma regra de Alex.

Quando um formulário pergunta qualquer um desses itens, Alex deixa o campo vazio e põe esse campo na lista **"Preencha estes campos por conta própria antes de enviar"**, com o rótulo do próprio formulário. Você digita essas respostas na janela do navegador.

## Como Alex reconhece uma cédula

Criamos Alex para nunca guardar números de documentos oficiais, dados de pagamento nem datas de nascimento. Uma cédula tem dez dígitos, e um celular equatoriano também. O último dígito da cédula é um dígito verificador, mas cerca de um em cada dez números de telefone comuns passa nessa verificação por acaso.

Por isso, Alex observa como o número está escrito e o que está perto dele. "Cédula 1714307103" nunca é guardado, nem "171430710-3", com o hífen. Os mesmos dez dígitos seguidos, sem nada que diga o que são, parecem um número de telefone e são tratados como tal. O RUC de uma pessoa, que é a cédula seguida de 001, é reconhecido por si só.

Os dados que Alex guarda ficam no seu computador, em um banco de dados criptografado quando o sistema permite. Os modelos de IA veem marcadores no lugar dos seus contatos e do seu endereço. A [página de privacidade desde a concepção](/privacy-by-design) explica como isso funciona.

## Alex continua nunca enviando sua candidatura

**Alex nunca envia uma candidatura.** Alex para antes do botão final (como "Postular" ou "Enviar"), mostra o que foi preenchido e lista o que ficou para você. Você clica no botão de envio quando quiser. O agente de navegador também é opcional: você pode se candidatar à mão com os documentos que Alex escreve.

## Ainda não conferido por alguém no Equador

Montamos o suporte ao Equador com fontes públicas, como as leis acima e a página da OCDE sobre números de identificação fiscal. Cada uma está registrada no código de Alex com a data em que a lemos. Não encontramos nenhum texto oficial sobre o dígito verificador da cédula, então Alex usa a regra de uma biblioteca de código aberto muito usada. Ninguém que more no Equador e preencha esses formulários conferiu os rótulos ainda.

Por isso, Seus dados mostra um aviso quando o Equador é seu país de residência, com o link **Informar um problema**. Ele abre seu próprio app de e-mail com uma mensagem para nós; Alex não envia nada. Um e-mail de uma linha com o rótulo do campo já ajuda.

## O que vem por aí

Esta versão também adiciona o [Uruguai](/blog/alex-in-uruguay), a [Guatemala](/blog/alex-in-guatemala), a [Costa Rica](/blog/alex-in-costa-rica), a [Bolívia](/blog/alex-in-bolivia) e a [República Dominicana](/blog/alex-in-dominican-republic), cada país com seu próprio post. Alex já funcionava em candidaturas de emprego na [Espanha](/blog/alex-in-spain), no [México](/blog/alex-in-mexico), na [Argentina](/blog/alex-in-argentina), no [Chile](/blog/alex-in-chile), na [Colômbia](/blog/alex-in-colombia) e no [Peru](/blog/alex-in-peru). Desde a versão 2.2.0, o Alex também funciona em El Salvador, em Honduras, na Nicarágua, no Panamá, no Paraguai e na Venezuela.

## Resumindo

Alex agora preenche formulários de emprego equatorianos com seu nome, e-mail, celular, o salário que você quer e o endereço com a provincia. O cantón e a parroquia ficam para você preencher. A cédula, o RUC e outras respostas pessoais ficam com você, e Alex nunca clica no botão de envio.

[Baixe Alex](/download) e experimente na sua próxima candidatura no Equador. Na [página de privacidade desde a concepção](/privacy-by-design), veja como Alex mantém seus dados no seu computador.

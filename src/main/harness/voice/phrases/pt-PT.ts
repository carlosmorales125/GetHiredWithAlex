import type { PhraseTable } from './index';

/** Portuguese as spoken in Portugal (tu), with "pára" as written before the 1990 agreement. */
export default {
  YES: ['sim', 'ok', 'está bem', 'pode ser', 'claro', 'força', 'avança', 'continua', 'continuar'],
  NO: ['não', 'agora não', 'não obrigado'],
  CANCEL: ['cancela', 'cancelar', 'para', 'pára', 'esquece', 'deixa estar'],
  CANCEL_EDIT: [
    'para a alteração',
    'cancela a alteração',
    'para de editar',
    'pára de editar',
    'cancela a edição',
  ],
  UNDO: ['anular', 'anula', 'anula isso', 'desfazer', 'desfaz isso'],
  REDO: ['refazer', 'refaz', 'refaz isso', 'repor'],
  PAUSE: ['pausa', 'pausa a fila', 'pausar a fila', 'põe a fila em pausa'],
  RESUME: ['retoma', 'retomar', 'retoma a fila', 'retomar a fila'],
  NEXT: [
    'seguinte',
    'página seguinte',
    'próxima página',
    'vai para a página seguinte',
    'passa à página seguinte',
  ],
  LIST_REMAINING: [
    'o que falta',
    'o que é que falta',
    'o que falta preencher',
    'o que ainda falta preencher',
  ],
  WHERE_IS_SUBMIT: [
    'onde está o botão de enviar',
    'onde está o botão enviar',
    'mostra-me o botão de enviar',
  ],
  TAKE_OVER: [
    'eu trato desta parte',
    'deixa-me fazer esta parte',
    'a partir daqui faço eu',
    'para eu faço isto',
  ],
  SKIP_OPTIONAL: [
    'salta as perguntas opcionais',
    'ignora as perguntas opcionais',
    'salta os campos opcionais',
    'ignora os campos opcionais',
  ],
  RESUME_FILL: ['continua', 'continuar', 'avança', 'segue'],
  FILL_REST: ['preenche o resto', 'preenche o resto por mim', 'faz o resto'],
  FILL_CONTACT: [
    'preenche os meus dados de contacto',
    'põe os meus dados de contacto',
    'preenche os meus contactos',
  ],
  READ_ALOUD: ['repete', 'diz outra vez', 'lê', 'lê isso', 'lê outra vez', 'lê-mo'],
  SHOW_CHANGES: [
    'mostra as alterações',
    'mostra-me as alterações',
    'o que mudou',
    'o que é que mudou',
  ],
  APPROVE_DOCUMENTS: [
    'aprova-os',
    'aprova os dois',
    'aprova os documentos',
    'aprova os meus documentos',
  ],
  HELP: ['ajuda', 'o que posso dizer', 'o que é que posso dizer', 'o que podes fazer'],
  STOP_LISTENING: [
    'para de ouvir',
    'pára de ouvir',
    'desliga o modo de voz',
    'modo de voz desligado',
  ],
  POLITE: ['por favor', 'se faz favor'],
} satisfies PhraseTable;

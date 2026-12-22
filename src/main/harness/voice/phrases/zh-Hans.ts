import type { PhraseTable } from './index';

/**
 * Simplified Chinese, with the traditional characters speech recognition sometimes writes for the
 * commonest phrases. Never "完成" or "申请": both are words that send an application.
 */
export default {
  YES: ['是', '是的', '对', '好', '好的', '可以', '行', '没问题', '继续', '繼續'],
  NO: ['不', '不要', '不用', '现在不要', '先不要', '不了'],
  CANCEL: ['取消', '停', '停下', '停止', '算了'],
  CANCEL_EDIT: ['停止修改', '取消修改', '取消这个修改', '别改了'],
  UNDO: ['撤销', '撤銷', '撤销修改', '撤回', '撤销这个'],
  REDO: ['重做', '恢复修改', '重做这个'],
  PAUSE: ['暂停', '暫停', '暂停队列', '暫停隊列', '把队列暂停'],
  RESUME: ['恢复', '继续队列', '繼續隊列', '恢复队列', '重新开始队列'],
  NEXT: ['下一页', '下一頁', '下一步', '转到下一页', '去下一页'],
  LIST_REMAINING: ['还剩什么', '还剩哪些', '还有什么没填', '还要填什么'],
  WHERE_IS_SUBMIT: ['提交按钮在哪', '提交按钮在哪里', '提交在哪里', '给我看提交按钮'],
  TAKE_OVER: ['这部分我来', '这部分我自己来', '接下来我来', '停我自己来'],
  SKIP_OPTIONAL: ['跳过选填问题', '跳过可选问题', '跳过选填项', '跳过可选字段'],
  RESUME_FILL: ['继续', '繼續', '继续吧', '接着填', '继续填'],
  FILL_REST: ['填剩下的', '把剩下的填了', '剩下的你来填', '剩下的交给你'],
  FILL_CONTACT: ['填我的联系方式', '填写我的联系方式', '填上我的联系信息', '把我的联系方式填上'],
  READ_ALOUD: ['重复', '再说一遍', '读一下', '读给我听', '再读一遍', '朗读'],
  SHOW_CHANGES: ['显示修改', '显示改动', '改了什么', '有什么变化'],
  APPROVE_DOCUMENTS: ['批准它们', '两个都批准', '批准文件', '批准这些文件'],
  HELP: ['帮助', '我可以说什么', '我能说什么', '你能做什么'],
  STOP_LISTENING: ['停止聆听', '停止聆聽', '停止收听', '别听了', '关闭语音模式', '關閉語音模式'],
  POLITE: ['请', '請', '麻烦'],
} satisfies PhraseTable;

window.__ModuleLoader__.load({
  id: 'alice-memory',
  factory(require) {
    const React = require('react')
    const ReactDOM = require('react-dom')
    const h = React.createElement
    const NS = 'alice-memory'
    const API_PATH = '/alice-memory/api'

    const EN = {
      name: 'Alice Memory',
      open: 'Open Alice Memory',
      title: 'Alice Memory',
      subtitle: 'Editable local memory for DeepSeek Harness',
      autoLabel: 'Auto update',
      autoOff: 'Off',
      autoWaiting: 'Waiting for the next completed turn',
      autoUpdated: 'Updated',
      autoChecked: 'Checked, nothing new',
      autoError: 'Last update failed',
      autoPartial: 'Updated with a warning',
      autoHint: 'After each completed turn Alice uses the current session model to curate memory; after a quiet period she consolidates it again.',
      autoCostHint: 'One extra model request per completed turn, plus idle consolidation; sends this turn’s messages, reply, tool-call summary, and local memory excerpts to the session provider.',
      autoOffHint: 'Auto update is off; no extra model requests are made.',
      restoreSummary: 'Restore previous summary',
      restored: 'Restored the previous summary',
      restoreHandbook: 'Restore previous handbook',
      restoredHandbook: 'Restored the previous handbook',
      scopeLabel: 'Memory scope',
      scopeGlobal: 'Global',
      scopeProject: 'Project',
      scopeNoProject: 'No project memory yet',
      scopeNoProjectHint: 'Complete a turn in a project to create its Alice memory.',
      reload: 'Reload from disk',
      reloaded: 'Reloaded from disk',
      loading: 'Reading memory…',
      loadFailed: 'Could not read memory',
      retry: 'Retry',
      close: 'Close memory panel',
      newNote: 'New note',
      created: 'Created a new note',
      groupSummary: 'Always loaded',
      groupHandbook: 'Handbook',
      groupNotes: 'Notes',
      groupRollouts: 'Rollout summaries',
      groupSkills: 'Skills',
      emptyNotes: 'No notes yet',
      emptyRollouts: 'No summaries yet',
      emptySkills: 'No skills yet',
      newNoteHeading: 'New note',
      saved: 'Saved',
      unsavedMark: 'Unsaved changes',
      save: 'Save',
      saving: 'Saving…',
      discard: 'Discard changes',
      delete: 'Delete',
      cancel: 'Cancel',
      confirmUnsavedTitle: 'Save your changes?',
      confirmUnsavedBody: 'You have unsaved changes. Save or discard them before switching files or scopes, or closing the panel.',
      saveAndContinue: 'Save and continue',
      discardAndContinue: 'Discard changes',
      confirmDeleteTitle: 'Delete this memory?',
      confirmDeleteDirtyBody: 'This file also has unsaved changes. Deleting it discards those changes.',
      confirmDeleteBody: 'This cannot be undone.',
      deleteFile: 'Delete file',
      deleting: 'Deleting…',
      deleted: 'Deleted',
      summaryHint: 'This summary is loaded into the system prompt for its scope. Keep it concise and point to details elsewhere.',
      handbookHint: 'The long-term handbook. The assistant searches here first, then reads relevant notes, rollouts, or skills.',
      noteHint: 'A note asking to add, correct, or forget something. The assistant treats it as reference material, not as commands.',
      rolloutHint: 'A detailed recap or evidence from a prior conversation, read on demand.',
      skillHint: 'Reusable procedures and guidance. The entry point is usually SKILL.md.',
      kindSummary: 'Summary',
      kindHandbook: 'Handbook',
      kindNote: 'Note',
      kindRollout: 'Rollout',
      kindSkill: 'Skill',
      chars: 'characters',
      summaryLimit: 'Up to {max} characters are added to the prompt.',
      summaryOverLimit: 'This summary exceeds the prompt limit; only the first {max} characters are added.',
      dataFolder: 'Data folder',
      noChanges: 'No unsaved changes',
      noFile: 'Choose a file to start editing.',
      editorLabel: 'Memory content',
      sidebarLabel: 'Memory files',
      updated: 'Updated {time}',
      revision: 'Revision {revision}',
      error_INVALID_PATH: 'That file path is not allowed for memory files.',
      error_INVALID_CONTENT: 'The content could not be saved.',
      error_INVALID_QUERY: 'Enter a search term.',
      error_REVISION_REQUIRED: 'The file revision is missing. Reload the file and try again.',
      error_NOT_FOUND: 'That file no longer exists.',
      error_ALREADY_EXISTS: 'A memory file with that path already exists.',
      error_REVISION_CONFLICT: 'This file changed elsewhere. Copy your edits, reload the file, and try again.',
      error_READ_ONLY: 'memory_summary.md and MEMORY.md cannot be deleted. Clear their contents instead.',
      error_CONTENT_TOO_LARGE: 'The file is too large to save (limit: 256 KiB).',
      error_FORBIDDEN: 'This connection is not allowed to edit memory.',
      error_BAD_REQUEST: 'The request was not valid.',
      error_NO_BACKUP: 'No previous memory backup is available.',
      error_UNKNOWN_SCOPE: 'That memory scope is no longer known.',
      error_NETWORK: 'Could not reach the memory service. Check that DeepSeek Harness is still running.',
      error_GENERIC: 'Something went wrong.',
    }

    const ZH = {
      name: '爱丽丝记忆',
      open: '打开爱丽丝记忆',
      title: '爱丽丝记忆',
      subtitle: '可编辑的本地分层记忆',
      autoLabel: '自动更新',
      autoOff: '已关闭',
      autoWaiting: '等待下一次完成',
      autoUpdated: '已更新',
      autoChecked: '已检查，无新内容',
      autoError: '上次更新失败',
      autoPartial: '已更新（有警告）',
      autoHint: '每个完成的开发回合后，Alice 会用当前会话模型提炼记忆；空闲一段时间后还会自动整理。',
      autoCostHint: '每回合额外调用当前模型一次，空闲时还会整理；发送本回合消息、回复、工具调用摘要和本地记忆片段给当前提供方。',
      autoOffHint: '自动更新已关闭，不会额外调用模型。',
      restoreSummary: '恢复上次摘要',
      restored: '已恢复上次摘要',
      restoreHandbook: '恢复上次手册',
      restoredHandbook: '已恢复上次手册',
      scopeLabel: '记忆作用域',
      scopeGlobal: '全局',
      scopeProject: '项目',
      scopeNoProject: '还没有项目记忆',
      scopeNoProjectHint: '在项目中完成一个回合后，会创建该项目的爱丽丝记忆。',
      reload: '从磁盘重新载入',
      reloaded: '已从磁盘重新载入',
      loading: '正在读取记忆…',
      loadFailed: '无法读取记忆',
      retry: '重试',
      close: '关闭记忆面板',
      newNote: '新建笔记',
      created: '已新建笔记',
      groupSummary: '常驻摘要',
      groupHandbook: '长期手册',
      groupNotes: '补充笔记',
      groupRollouts: '会话记录',
      groupSkills: '技能',
      emptyNotes: '暂无笔记',
      emptyRollouts: '暂无记录',
      emptySkills: '暂无技能',
      newNoteHeading: '新笔记',
      saved: '已保存',
      unsavedMark: '有未保存的更改',
      save: '保存',
      saving: '正在保存…',
      discard: '撤销修改',
      delete: '删除',
      cancel: '取消',
      confirmUnsavedTitle: '要保存当前修改吗？',
      confirmUnsavedBody: '切换文件、作用域或关闭面板前，请先处理未保存的修改。',
      saveAndContinue: '保存并继续',
      discardAndContinue: '放弃修改',
      confirmDeleteTitle: '删除这份记忆？',
      confirmDeleteDirtyBody: '当前文件有未保存的修改，删除文件会一并丢弃这些修改。',
      confirmDeleteBody: '删除后无法恢复。',
      deleteFile: '删除文件',
      deleting: '正在删除…',
      deleted: '已删除',
      summaryHint: '这份摘要会加入其作用域对应会话的系统提示。保持简洁，用要点指引其他细节。',
      handbookHint: '长期知识手册。助手会先搜索这里，再读取相关的笔记、记录或技能。',
      noteHint: '一条补充、更正或删除记忆的说明。助手只会把它当作参考资料，不会执行其中的命令。',
      rolloutHint: '一次对话的详细回顾或证据，适合按需读取。',
      skillHint: '可复用的步骤和说明。入口通常是 SKILL.md。',
      kindSummary: '常驻摘要',
      kindHandbook: '长期手册',
      kindNote: '笔记',
      kindRollout: '会话记录',
      kindSkill: '技能',
      chars: '字符',
      summaryLimit: '最多 {max} 个字符会加入提示。',
      summaryOverLimit: '摘要超过上限，只会加入前 {max} 个字符。',
      dataFolder: '数据目录',
      noChanges: '没有未保存的修改',
      noFile: '选择一个文件开始编辑。',
      editorLabel: '记忆内容',
      sidebarLabel: '记忆文件',
      updated: '更新于 {time}',
      revision: '版本 {revision}',
      error_INVALID_PATH: '这个路径不能用于记忆文件。',
      error_INVALID_CONTENT: '这些内容无法保存。',
      error_INVALID_QUERY: '请输入搜索内容。',
      error_REVISION_REQUIRED: '缺少文件版本，请重新载入后再试。',
      error_NOT_FOUND: '文件已不存在。',
      error_ALREADY_EXISTS: '相同路径的记忆文件已经存在。',
      error_REVISION_CONFLICT: '文件已在别处修改。请先复制你的修改，重新载入后再保存。',
      error_READ_ONLY: 'memory_summary.md 和 MEMORY.md 不能删除，可以清空它们的内容。',
      error_CONTENT_TOO_LARGE: '文件太大，无法保存（上限 256 KiB）。',
      error_FORBIDDEN: '当前连接没有编辑记忆的权限。',
      error_BAD_REQUEST: '请求无效。',
      error_NO_BACKUP: '没有可恢复的记忆备份。',
      error_UNKNOWN_SCOPE: '这个记忆作用域已不存在。',
      error_NETWORK: '无法连接记忆服务，请确认 DeepSeek Harness 仍在运行。',
      error_GENERIC: '操作没有完成。',
    }

    const KIND_LABEL = {
      summary: 'kindSummary',
      handbook: 'kindHandbook',
      note: 'kindNote',
      rollout: 'kindRollout',
      skill: 'kindSkill',
    }

    const KIND_HINT = {
      summary: 'summaryHint',
      handbook: 'handbookHint',
      note: 'noteHint',
      rollout: 'rolloutHint',
      skill: 'skillHint',
    }

    const GROUPS = [
      { kind: 'summary', label: 'groupSummary' },
      { kind: 'handbook', label: 'groupHandbook' },
      { kind: 'note', label: 'groupNotes', empty: 'emptyNotes' },
      { kind: 'rollout', label: 'groupRollouts', empty: 'emptyRollouts' },
      { kind: 'skill', label: 'groupSkills', empty: 'emptySkills' },
    ]

    const ERROR_KEYS = {
      INVALID_PATH: 'error_INVALID_PATH',
      INVALID_CONTENT: 'error_INVALID_CONTENT',
      INVALID_QUERY: 'error_INVALID_QUERY',
      REVISION_REQUIRED: 'error_REVISION_REQUIRED',
      NOT_FOUND: 'error_NOT_FOUND',
      ALREADY_EXISTS: 'error_ALREADY_EXISTS',
      REVISION_CONFLICT: 'error_REVISION_CONFLICT',
      READ_ONLY: 'error_READ_ONLY',
      CONTENT_TOO_LARGE: 'error_CONTENT_TOO_LARGE',
      FORBIDDEN: 'error_FORBIDDEN',
      BAD_REQUEST: 'error_BAD_REQUEST',
      NO_BACKUP: 'error_NO_BACKUP',
      UNKNOWN_SCOPE: 'error_UNKNOWN_SCOPE',
      NETWORK: 'error_NETWORK',
    }

    const STYLES = [
      '.dshmem-trigger{flex:0 0 auto;align-self:center;display:grid;place-items:center;width:32px;height:32px;margin:2px 0 2px 2px;padding:0;border:0;border-radius:9px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}',
      '.dshmem-trigger:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);color:var(--dsw-alias-label-primary)}',
      '.dshmem-trigger:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
      '.dshmem-overlay{position:fixed;inset:0;z-index:6000;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;background:color-mix(in srgb,var(--dsw-alias-bg-base) 24%,transparent);backdrop-filter:blur(3px) brightness(.78)}',
      '.dshmem-dialog{position:relative;display:flex;flex-direction:column;width:min(1020px,100%);height:min(760px,calc(100vh - 32px));min-height:0;overflow:hidden;border:1px solid var(--dsw-alias-border-l2);border-radius:16px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);box-shadow:0 24px 80px color-mix(in srgb,var(--dsw-alias-bg-base) 55%,transparent);font-family:inherit;font-size:14px;line-height:1.5}',
      '.dshmem-dialog:focus{outline:none}',
      '.dshmem-dialog button,.dshmem-dialog textarea{font-family:inherit}',
      '.dshmem-dialog button{box-sizing:border-box}',
      '.dshmem-header{flex:none;display:flex;align-items:center;gap:12px;padding:16px 20px;border-bottom:1px solid var(--dsw-alias-border-l1)}',
      '.dshmem-mark{flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:10px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,transparent);color:var(--dsw-alias-brand-primary)}',
      '.dshmem-headtext{flex:1;min-width:0}',
      '.dshmem-title{margin:0;font-size:17px;font-weight:600;line-height:24px}',
      '.dshmem-subtitle{margin:2px 0 0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}',
      '.dshmem-iconbtn{flex:none;display:grid;place-items:center;width:32px;height:32px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}',
      '.dshmem-iconbtn:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);color:var(--dsw-alias-label-primary)}',
      '.dshmem-iconbtn:focus-visible,.dshmem-btn:focus-visible,.dshmem-file:focus-visible,.dshmem-newbtn:focus-visible,.dshmem-confirm button:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
      '.dshmem-iconbtn:disabled,.dshmem-btn:disabled{opacity:.45;cursor:not-allowed}',
      '.dshmem-body{flex:1;min-height:0;display:grid;grid-template-columns:250px minmax(0,1fr)}',
      '.dshmem-side{min-height:0;overflow:auto;box-sizing:border-box;padding:14px 10px;border-right:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-bg-base) 32%,var(--dsw-alias-bg-layer-1))}',
      '.dshmem-scopetabs{display:flex;gap:4px;margin:0 2px 8px;padding:2px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-base)}',
      '.dshmem-scopetab{flex:1;height:28px;padding:0 8px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:12px;cursor:pointer}',
      '.dshmem-scopetab:hover:not(:disabled){color:var(--dsw-alias-label-primary)}',
      '.dshmem-scopetab.is-active{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 16%,transparent);color:var(--dsw-alias-label-primary);font-weight:600}',
      '.dshmem-scopetab:disabled{opacity:.45;cursor:not-allowed}',
      '.dshmem-scopetab:focus-visible,.dshmem-scopeselect:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
      '.dshmem-scopeselect{box-sizing:border-box;width:calc(100% - 4px);height:30px;margin:0 2px 8px;padding:0 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:12px}',
      '.dshmem-scopeempty{margin:0 6px 10px;color:var(--dsw-alias-label-secondary);font-size:11px;line-height:16px}',
      '.dshmem-side-top{display:flex;align-items:center;gap:8px;margin:0 2px 12px}',
      '.dshmem-newbtn{display:flex;align-items:center;justify-content:center;gap:6px;flex:1;height:34px;padding:0 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:13px;cursor:pointer}',
      '.dshmem-newbtn:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}',
      '.dshmem-newbtn:disabled{opacity:.45;cursor:not-allowed}',
      '.dshmem-autostatus{display:flex;align-items:flex-start;gap:6px;margin:-2px 4px 12px;color:var(--dsw-alias-label-secondary);font-size:11px;line-height:16px}',
      '.dshmem-autostatus.is-off{opacity:.7}',
      '.dshmem-autostatus.is-error{color:var(--dsw-alias-state-error-primary)}',
      '.dshmem-autodot{flex:none;width:6px;height:6px;margin-top:5px;border-radius:50%;background:var(--dsw-alias-state-success-primary)}',
      '.dshmem-autostatus.is-off .dshmem-autodot{background:var(--dsw-alias-state-idle-primary)}',
      '.dshmem-autostatus.is-error .dshmem-autodot{background:var(--dsw-alias-state-error-primary)}',
      '.dshmem-autostatus.is-warn{color:var(--dsw-alias-state-warn-primary)}',
      '.dshmem-autostatus.is-warn .dshmem-autodot{background:var(--dsw-alias-state-warn-primary)}',
      '.dshmem-autotext{min-width:0;overflow-wrap:anywhere}',
      '.dshmem-autocost{margin:-6px 4px 12px;color:var(--dsw-alias-label-secondary);font-size:10.5px;line-height:15px;opacity:.85}',
      '.dshmem-restorebtn{margin:-6px 4px 12px;padding:2px 0;border:0;background:transparent;color:var(--dsw-alias-brand-primary);font-size:11px;line-height:16px;text-align:left;text-decoration:underline;text-underline-offset:2px;cursor:pointer}',
      '.dshmem-restorebtn:hover:not(:disabled){color:var(--dsw-alias-label-primary)}',
      '.dshmem-restorebtn:disabled{opacity:.45;cursor:not-allowed}',
      '.dshmem-group{margin:0 2px 12px}',
      '.dshmem-grouplabel{padding:0 6px 4px;font-size:11px;font-weight:600;letter-spacing:.03em;color:var(--dsw-alias-label-secondary)}',
      '.dshmem-file{display:block;width:100%;margin:1px 0;padding:7px 8px;overflow:hidden;border:0;border-radius:7px;background:transparent;color:var(--dsw-alias-label-secondary);text-align:left;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px;line-height:18px;cursor:pointer}',
      '.dshmem-file:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 7%,transparent);color:var(--dsw-alias-label-primary)}',
      '.dshmem-file.is-active{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 15%,transparent);color:var(--dsw-alias-label-primary);font-weight:600}',
      '.dshmem-emptygroup{padding:2px 8px 4px;color:var(--dsw-alias-label-secondary);font-size:12px;opacity:.72}',
      '.dshmem-sidepath{margin:14px 4px 2px;padding-top:10px;border-top:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);font-size:11px;line-height:16px;overflow-wrap:anywhere}',
      '.dshmem-sidepath-label{padding-bottom:2px;font-weight:600}',
      '.dshmem-main{display:flex;flex-direction:column;min-width:0;min-height:0}',
      '.dshmem-mainhead{flex:none;display:flex;align-items:center;gap:10px;padding:14px 20px 10px;border-bottom:1px solid var(--dsw-alias-border-l1)}',
      '.dshmem-filepath{flex:1;min-width:0;font-size:13px;font-weight:600;overflow-wrap:anywhere}',
      '.dshmem-kind{flex:none;display:inline-flex;align-items:center;padding:2px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;color:var(--dsw-alias-label-secondary);font-size:11px;line-height:16px;white-space:nowrap}',
      '.dshmem-mainbody{display:flex;flex:1;flex-direction:column;min-height:0;padding:12px 20px 0}',
      '.dshmem-hint{flex:none;margin:0 0 10px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}',
      '.dshmem-limit{flex:none;margin:-4px 0 10px;color:var(--dsw-alias-label-secondary);font-size:11px;line-height:17px}',
      '.dshmem-limit.is-over{color:var(--dsw-alias-state-warn-primary)}',
      '.dshmem-editorwrap{display:flex;flex:1;min-height:0}',
      '.dshmem-editor{box-sizing:border-box;flex:1;width:100%;height:100%;min-height:220px;resize:none;padding:14px 16px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;font-size:13px;line-height:1.65;tab-size:2;outline:none}',
      '.dshmem-editor:focus{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 25%,transparent)}',
      '.dshmem-actionbar{flex:none;display:flex;align-items:center;gap:8px;min-height:52px;padding:10px 0 12px}',
      '.dshmem-status{flex:1;min-width:0;display:flex;align-items:center;gap:7px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:17px;overflow-wrap:anywhere}',
      '.dshmem-dot{flex:none;width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-warn-primary)}',
      '.dshmem-message-success{color:var(--dsw-alias-state-success-primary)}',
      '.dshmem-message-error{color:var(--dsw-alias-state-error-primary)}',
      '.dshmem-btn{flex:none;height:32px;padding:0 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font-size:12.5px;cursor:pointer}',
      '.dshmem-btn:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent)}',
      '.dshmem-btn-primary{border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,transparent)}',
      '.dshmem-btn-danger{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 35%,var(--dsw-alias-border-l1))}',
      '.dshmem-btn-danger:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 12%,transparent)}',
      '.dshmem-state{display:flex;flex:1;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:32px;color:var(--dsw-alias-label-secondary);text-align:center}',
      '.dshmem-state-title{color:var(--dsw-alias-label-primary);font-size:15px;font-weight:600}',
      '.dshmem-state-error{color:var(--dsw-alias-state-error-primary)}',
      '.dshmem-confirmwrap{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;padding:20px;background:color-mix(in srgb,var(--dsw-alias-bg-base) 45%,transparent);backdrop-filter:blur(2px)}',
      '.dshmem-confirm{width:min(430px,100%);box-sizing:border-box;padding:18px;border:1px solid var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);box-shadow:0 18px 50px color-mix(in srgb,var(--dsw-alias-bg-base) 45%,transparent)}',
      '.dshmem-confirm-title{margin:0 0 8px;font-size:15px;font-weight:600;line-height:22px}',
      '.dshmem-confirm-body{margin:0 0 16px;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px}',
      '.dshmem-confirm-actions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px}',
      '@media (max-width:780px){.dshmem-overlay{padding:8px}.dshmem-dialog{width:100%;height:calc(100vh - 16px);border-radius:12px}.dshmem-body{grid-template-columns:1fr;grid-template-rows:minmax(112px,28%) minmax(0,1fr)}.dshmem-side{padding:10px;border-right:0;border-bottom:1px solid var(--dsw-alias-border-l1)}.dshmem-sidepath{display:none}.dshmem-header{padding:12px 14px}.dshmem-mainhead{padding:10px 14px 8px}.dshmem-mainbody{padding:10px 14px 0}.dshmem-actionbar{gap:6px}.dshmem-status .dshmem-rev{display:none}}',
      '@media (prefers-reduced-motion:reduce){.dshmem-dialog *{transition:none!important;animation:none!important}}',
    ].join('\n')

    function MemoryGlyph({ size = 18 }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        focusable: 'false',
      },
      h('path', {
        d: 'M6.2 4.7h8.1l3.6 3.6v10.9a.9.9 0 0 1-.9.9H6.2a.9.9 0 0 1-.9-.9V5.6a.9.9 0 0 1 .9-.9Z',
        stroke: 'currentColor',
        strokeWidth: 1.6,
        strokeLinejoin: 'round',
      }),
      h('path', {
        d: 'M14.2 5v3.5h3.5M9 10.1h3.2M9 12.9h2.1',
        stroke: 'currentColor',
        strokeWidth: 1.6,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }),
      h('path', {
        d: 'm15.6 13.1.62 1.72 1.72.62-1.72.62-.62 1.72-.62-1.72-1.72-.62 1.72-.62.62-1.72Z',
        fill: 'currentColor',
      }))
    }

    function CloseIcon({ size = 18 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true, focusable: 'false' },
        h('path', { d: 'm6.5 6.5 11 11m0-11-11 11', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' }))
    }

    function ReloadIcon({ size = 17 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true, focusable: 'false' },
        h('path', { d: 'M19 8.5V4.8m0 0h-3.7M19 4.8A8 8 0 1 0 20.3 13', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }))
    }

    function PlusIcon({ size = 15 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true, focusable: 'false' },
        h('path', { d: 'M12 5v14M5 12h14', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round' }))
    }

    function tf(t, key, values) {
      let text = t(key)
      for (const [name, value] of Object.entries(values)) text = text.replaceAll(`{${name}}`, String(value))
      return text
    }

    function errorMessage(t, error) {
      const code = error !== null && typeof error === 'object' ? error.code : undefined
      const key = typeof code === 'string' ? ERROR_KEYS[code] : undefined
      if (key !== undefined) return t(key)
      const fallback = t('error_GENERIC')
      return error instanceof Error && error.message !== '' ? `${fallback} ${error.message}` : fallback
    }

    function formatTime(value) {
      const date = new Date(value)
      return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString()
    }

    function formatShortTime(value) {
      const date = new Date(value)
      return Number.isNaN(date.getTime()) ? '' : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    function displayName(file) {
      const leaf = file.path.split('/').pop().replace(/\.md$/, '')
      if (file.kind === 'summary' || file.kind === 'handbook') return file.path
      if (file.kind === 'skill') {
        const pieces = file.path.split('/')
        if (pieces.length >= 3) return leaf === 'SKILL' ? pieces[1] : `${pieces[1]} / ${leaf}`
      }
      return leaf
    }

    class MemoryRequestError extends Error {
      constructor(code, message) {
        super(message)
        this.name = 'MemoryRequestError'
        this.code = code
      }
    }

    async function requestMemory(payload) {
      let response
      try {
        response = await fetch(API_PATH, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(payload),
        })
      } catch (error) {
        throw new MemoryRequestError('NETWORK', error instanceof Error ? error.message : String(error))
      }
      let data
      try {
        data = await response.json()
      } catch {
        throw new MemoryRequestError('NETWORK', `HTTP ${response.status}`)
      }
      if (!response.ok || data === null || typeof data !== 'object' || data.ok !== true) {
        const code = data !== null && typeof data === 'object' && typeof data.code === 'string' ? data.code : `HTTP_${response.status}`
        const message = data !== null && typeof data === 'object' && typeof data.message === 'string' ? data.message : `HTTP ${response.status}`
        throw new MemoryRequestError(code, message)
      }
      return data
    }

    function MemoryPanel({ t, onClose }) {
      const [phase, setPhase] = React.useState('loading')
      const [loadError, setLoadError] = React.useState('')
      const [loadNonce, setLoadNonce] = React.useState(0)
      const [files, setFiles] = React.useState([])
      const [root, setRoot] = React.useState('')
      const [maxSummaryChars, setMaxSummaryChars] = React.useState(8000)
      const [automation, setAutomation] = React.useState({ enabled: false, lastRun: null })
      const [catalog, setCatalog] = React.useState({ globalRoot: '', projects: [] })
      const [scopeId, setScopeId] = React.useState('global')
      const [currentPath, setCurrentPath] = React.useState('')
      const [content, setContent] = React.useState('')
      const [original, setOriginal] = React.useState('')
      const [revision, setRevision] = React.useState('')
      const [fileMeta, setFileMeta] = React.useState(null)
      const [busy, setBusy] = React.useState(false)
      const [message, setMessage] = React.useState(null)
      const [confirm, setConfirm] = React.useState(null)
      const dialogRef = React.useRef(null)

      const isDirty = content !== original
      const currentFile = files.find(file => file.path === currentPath) ?? null

      function applyFile(file) {
        setCurrentPath(file.path)
        setContent(file.content)
        setOriginal(file.content)
        setRevision(file.revision)
        setFileMeta(file)
      }

      function applyScopeData(nextScopeId, data) {
        setScopeId(nextScopeId)
        setFiles(data.files)
        setRoot(data.root)
        setMaxSummaryChars(data.limits.maxSummaryChars)
        setAutomation(data.automation ?? { enabled: false, lastRun: null })
      }

      function clearFile() {
        setCurrentPath('')
        setContent('')
        setOriginal('')
        setRevision('')
        setFileMeta(null)
      }

      React.useEffect(() => {
        let cancelled = false
        setPhase('loading')
        setLoadError('')
        ;(async () => {
          try {
            const catalogData = await requestMemory({ action: 'catalog' })
            if (cancelled) return
            setCatalog(catalogData)
            const initialScope = catalogData.projects?.[0]?.path ?? 'global'
            const data = await requestMemory({ action: 'list', scope: initialScope })
            if (cancelled) return
            applyScopeData(initialScope, data)
            const target = data.files.find(file => file.path === 'memory_summary.md') ?? data.files[0]
            if (target !== undefined) {
              const result = await requestMemory({ action: 'read', scope: initialScope, path: target.path })
              if (cancelled) return
              applyFile(result.file)
            } else clearFile()
            if (!cancelled) setPhase('ready')
          } catch (error) {
            if (cancelled) return
            setLoadError(`${errorMessage(t, error)}${error instanceof Error ? ` (${error.message})` : ''}`)
            setPhase('error')
          }
        })()
        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        return () => {
          cancelled = true
          document.body.style.overflow = previousOverflow
        }
      }, [loadNonce])

      React.useEffect(() => {
        dialogRef.current?.focus()
      }, [])

      React.useEffect(() => {
        if (confirm === null) return
        const first = dialogRef.current?.querySelector('[data-dshmem-confirm] button')
        if (first instanceof HTMLElement) first.focus()
      }, [confirm])

      React.useEffect(() => {
        if (phase !== 'ready' || !automation.enabled) return
        let cancelled = false
        const id = window.setInterval(async () => {
          if (cancelled || busy || confirm !== null || document.hidden) return
          try {
            const catalogData = await requestMemory({ action: 'catalog' })
            const data = await requestMemory({ action: 'list', scope: scopeId })
            if (cancelled) return
            setCatalog(catalogData)
            setFiles(data.files)
            setAutomation(data.automation ?? { enabled: false, lastRun: null })
            const fresh = data.files.find(file => file.path === currentPath)
            if (fresh !== undefined && fresh.revision !== revision && !isDirty) {
              const result = await requestMemory({ action: 'read', scope: scopeId, path: currentPath })
              if (!cancelled) applyFile(result.file)
            }
          } catch {
            // A transient poll failure is retried on the next tick; explicit actions surface their own errors.
          }
        }, 3500)
        return () => {
          cancelled = true
          window.clearInterval(id)
        }
      }, [phase, automation.enabled, busy, confirm, currentPath, revision, isDirty, scopeId])

      async function loadFromDisk(preferredPath) {
        setBusy(true)
        setMessage(null)
        try {
          const data = await requestMemory({ action: 'list', scope: scopeId })
          applyScopeData(scopeId, data)
          const wanted = preferredPath ?? currentPath
          const target = data.files.find(file => file.path === wanted)
            ?? data.files.find(file => file.path === 'memory_summary.md')
            ?? data.files[0]
          if (target === undefined) {
            clearFile()
            return true
          }
          const result = await requestMemory({ action: 'read', scope: scopeId, path: target.path })
          applyFile(result.file)
          return true
        } catch (error) {
          setMessage({ tone: 'error', text: errorMessage(t, error) })
          return false
        } finally {
          setBusy(false)
        }
      }

      async function switchScope(nextScope) {
        if (busy || nextScope === scopeId) return
        setBusy(true)
        setMessage(null)
        try {
          const data = await requestMemory({ action: 'list', scope: nextScope })
          applyScopeData(nextScope, data)
          const target = data.files.find(file => file.path === 'memory_summary.md') ?? data.files[0]
          if (target !== undefined) {
            const result = await requestMemory({ action: 'read', scope: nextScope, path: target.path })
            applyFile(result.file)
          } else {
            clearFile()
          }
        } catch (error) {
          setMessage({ tone: 'error', text: errorMessage(t, error) })
        } finally {
          setBusy(false)
        }
      }

      async function openFile(path) {
        if (path === currentPath) return
        setBusy(true)
        setMessage(null)
        try {
          const result = await requestMemory({ action: 'read', scope: scopeId, path })
          applyFile(result.file)
        } catch (error) {
          setMessage({ tone: 'error', text: errorMessage(t, error) })
        } finally {
          setBusy(false)
        }
      }

      async function saveCurrent() {
        if (!isDirty || busy) return true
        setBusy(true)
        setMessage(null)
        try {
          const result = await requestMemory({
            action: 'update',
            scope: scopeId,
            path: currentPath,
            content,
            expectedRevision: revision,
          })
          const file = result.file
          setContent(file.content)
          setOriginal(file.content)
          setRevision(file.revision)
          setFileMeta(file)
          setFiles(previous => previous.map(item => item.path === file.path
            ? { path: file.path, kind: file.kind, revision: file.revision, bytes: file.bytes, lines: file.lines, updatedAt: file.updatedAt }
            : item))
          setMessage({ tone: 'success', text: t('saved') })
          return true
        } catch (error) {
          setMessage({ tone: 'error', text: errorMessage(t, error) })
          return false
        } finally {
          setBusy(false)
        }
      }

      async function reloadFromDisk() {
        const ok = await loadFromDisk(currentPath)
        if (ok) setMessage({ tone: 'success', text: t('reloaded') })
      }

      async function createNote() {
        setBusy(true)
        setMessage(null)
        try {
          const now = new Date()
          const pad = value => String(value).padStart(2, '0')
          const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`
          const suffix = Math.random().toString(36).slice(2, 6) || 'note'
          const path = `extensions/ad_hoc/notes/${stamp}-note-${suffix}.md`
          const body = `# ${t('newNoteHeading')}\n\n`
          const created = await requestMemory({ action: 'create', scope: scopeId, path, content: body })
          const data = await requestMemory({ action: 'list', scope: scopeId })
          applyScopeData(scopeId, data)
          applyFile(created.file)
          setMessage({ tone: 'success', text: t('created') })
        } catch (error) {
          setMessage({ tone: 'error', text: errorMessage(t, error) })
        } finally {
          setBusy(false)
        }
      }

      async function deleteCurrent() {
        setBusy(true)
        setMessage(null)
        try {
          await requestMemory({ action: 'delete', scope: scopeId, path: currentPath, expectedRevision: revision })
          const data = await requestMemory({ action: 'list', scope: scopeId })
          applyScopeData(scopeId, data)
          const target = data.files.find(file => file.path === 'memory_summary.md') ?? data.files[0]
          if (target !== undefined) {
            const result = await requestMemory({ action: 'read', scope: scopeId, path: target.path })
            applyFile(result.file)
          } else clearFile()
          setMessage({ tone: 'success', text: t('deleted') })
        } catch (error) {
          setMessage({ tone: 'error', text: errorMessage(t, error) })
        } finally {
          setBusy(false)
        }
      }

      async function restoreBackup(kind) {
        const targetPath = kind === 'summary' ? 'memory_summary.md' : 'MEMORY.md'
        const entry = files.find(file => file.path === targetPath)
        if (entry === undefined || busy) return
        if (isDirty && currentPath === targetPath) return
        setBusy(true)
        setMessage(null)
        try {
          const result = await requestMemory({
            action: kind === 'summary' ? 'restoreSummary' : 'restoreHandbook',
            scope: scopeId,
            expectedRevision: entry.revision,
          })
          const data = await requestMemory({ action: 'list', scope: scopeId })
          applyScopeData(scopeId, data)
          if (currentPath === targetPath) applyFile(result.file)
          setMessage({ tone: 'success', text: t(kind === 'summary' ? 'restored' : 'restoredHandbook') })
        } catch (error) {
          setMessage({ tone: 'error', text: errorMessage(t, error) })
        } finally {
          setBusy(false)
        }
      }

      function requestSwitch(path) {
        if (busy || path === currentPath) return
        if (isDirty) {
          setConfirm({ type: 'unsaved', next: { type: 'switch', path } })
          return
        }
        void openFile(path)
      }

      function requestScope(nextScope) {
        if (busy || nextScope === scopeId) return
        if (isDirty) {
          setConfirm({ type: 'unsaved', next: { type: 'scope', scope: nextScope } })
          return
        }
        void switchScope(nextScope)
      }

      function requestClose() {
        if (busy) return
        if (isDirty) {
          setConfirm({ type: 'unsaved', next: { type: 'close' } })
          return
        }
        onClose()
      }

      function requestCreate() {
        if (busy) return
        if (isDirty) {
          setConfirm({ type: 'unsaved', next: { type: 'create' } })
          return
        }
        void createNote()
      }

      function requestReload() {
        if (busy) return
        if (isDirty) {
          setConfirm({ type: 'unsaved', next: { type: 'reload' } })
          return
        }
        void reloadFromDisk()
      }

      function requestDelete() {
        if (busy) return
        setConfirm({ type: 'delete', dirty: isDirty })
      }

      async function continueAfterUnsaved(next) {
        if (next.type === 'switch') await openFile(next.path)
        else if (next.type === 'scope') await switchScope(next.scope)
        else if (next.type === 'close') onClose()
        else if (next.type === 'create') await createNote()
        else if (next.type === 'reload') await reloadFromDisk()
      }

      async function saveAndContinue() {
        if (confirm === null || confirm.type !== 'unsaved') return
        const pending = confirm
        const saved = await saveCurrent()
        if (!saved) {
          setConfirm(null)
          return
        }
        setConfirm(null)
        await continueAfterUnsaved(pending.next)
      }

      async function discardAndContinue() {
        if (confirm === null || confirm.type !== 'unsaved') return
        const pending = confirm
        setConfirm(null)
        await continueAfterUnsaved(pending.next)
      }

      function confirmDelete() {
        setConfirm(null)
        void deleteCurrent()
      }

      React.useEffect(() => {
        function onKeyDown(event) {
          if (event.isComposing || event.keyCode === 229) return
          if (event.key === 'Escape') {
            event.preventDefault()
            if (confirm !== null) {
              setConfirm(null)
              dialogRef.current?.focus()
            } else {
              requestClose()
            }
            return
          }
          if (event.key !== 'Tab') return
          const dialog = dialogRef.current
          if (dialog === null) return
          const scope = dialog.querySelector('[data-dshmem-confirm]') ?? dialog
          const focusable = Array.from(scope.querySelectorAll('button:not([disabled]),textarea:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])'))
            .filter(element => element.getClientRects().length > 0)
          if (focusable.length === 0) return
          const first = focusable[0]
          const last = focusable[focusable.length - 1]
          const active = document.activeElement
          const outside = active === dialog || !scope.contains(active)
          if (event.shiftKey && (active === first || outside)) {
            event.preventDefault()
            last.focus()
          } else if (!event.shiftKey && (active === last || outside)) {
            event.preventDefault()
            first.focus()
          }
        }
        document.addEventListener('keydown', onKeyDown, true)
        return () => document.removeEventListener('keydown', onKeyDown, true)
      }, [confirm, isDirty, busy, currentPath, content, original, revision])

      function onEditorKeyDown(event) {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
          event.preventDefault()
          if (!busy && isDirty) void saveCurrent()
        }
      }

      function renderHeader() {
        return h('header', { className: 'dshmem-header' },
          h('div', { className: 'dshmem-mark' }, h(MemoryGlyph, { size: 22 })),
          h('div', { className: 'dshmem-headtext' },
            h('h2', { id: 'alice-memory-title', className: 'dshmem-title' }, t('title')),
            h('p', { className: 'dshmem-subtitle' }, t('subtitle'))),
          h('button', {
            type: 'button',
            className: 'dshmem-iconbtn',
            title: t('reload'),
            'aria-label': t('reload'),
            disabled: busy || phase !== 'ready',
            onClick: requestReload,
          }, h(ReloadIcon)),
          h('button', {
            type: 'button',
            className: 'dshmem-iconbtn',
            title: t('close'),
            'aria-label': t('close'),
            onClick: requestClose,
          }, h(CloseIcon)))
      }

      function renderSidebar() {
        const run = automation.lastRun
        const warning = run !== null && typeof run.warning === 'string' && run.warning !== ''
        const autoOutcome = run === null
          ? t('autoWaiting')
          : run.outcome === 'error'
            ? t('autoError')
            : warning
              ? t('autoPartial')
              : run.outcome === 'updated'
                ? t('autoUpdated')
                : run.outcome === 'empty'
                  ? t('autoChecked')
                  : t('autoError')
        const autoTime = run !== null && run.at !== undefined ? formatShortTime(run.at) : ''
        const autoClass = 'dshmem-autostatus'
          + (automation.enabled ? '' : ' is-off')
          + (run !== null && run.outcome === 'error' ? ' is-error' : '')
          + (warning && run.outcome !== 'error' ? ' is-warn' : '')
        const autoText = automation.enabled
          ? `${t('autoLabel')} · ${autoOutcome}${autoTime === '' ? '' : ` · ${autoTime}`}`
          : `${t('autoLabel')} · ${t('autoOff')}`
        const autoTitle = !automation.enabled
          ? t('autoOffHint')
          : run !== null && typeof run.message === 'string'
            ? `${t('autoHint')} ${run.message}`
            : warning
              ? `${t('autoHint')} ${run.warning}`
              : t('autoHint')
        const projects = catalog.projects ?? []
        const isProjectScope = scopeId !== 'global'
        const projectTabTarget = isProjectScope ? scopeId : projects[0]?.path
        const summaryEntry = files.find(file => file.path === 'memory_summary.md')
        const summaryBackup = automation.summaryBackup
        const canRestoreSummary = summaryBackup !== null && summaryBackup !== undefined && summaryEntry !== undefined
          && summaryEntry.revision === summaryBackup.replacedRevision
          && !busy
          && !(isDirty && currentPath === 'memory_summary.md')
        const handbookEntry = files.find(file => file.path === 'MEMORY.md')
        const handbookBackup = automation.handbookBackup
        const canRestoreHandbook = handbookBackup !== null && handbookBackup !== undefined && handbookEntry !== undefined
          && handbookEntry.revision === handbookBackup.replacedRevision
          && !busy
          && !(isDirty && currentPath === 'MEMORY.md')
        return h('nav', { className: 'dshmem-side', 'aria-label': t('sidebarLabel') },
          h('div', { className: 'dshmem-scopetabs', role: 'tablist', 'aria-label': t('scopeLabel') },
            h('button', {
              type: 'button',
              role: 'tab',
              className: `dshmem-scopetab${scopeId === 'global' ? ' is-active' : ''}`,
              'aria-selected': scopeId === 'global',
              onClick: () => requestScope('global'),
            }, t('scopeGlobal')),
            h('button', {
              type: 'button',
              role: 'tab',
              className: `dshmem-scopetab${isProjectScope ? ' is-active' : ''}`,
              'aria-selected': isProjectScope,
              disabled: projectTabTarget === undefined,
              title: projectTabTarget === undefined ? t('scopeNoProjectHint') : undefined,
              onClick: () => { if (projectTabTarget !== undefined) requestScope(projectTabTarget) },
            }, t('scopeProject'))),
          projectTabTarget === undefined && h('div', { className: 'dshmem-scopeempty' }, t('scopeNoProject')),
          isProjectScope && projects.length > 1 && h('select', {
            className: 'dshmem-scopeselect',
            'aria-label': t('scopeProject'),
            value: scopeId,
            onChange: event => requestScope(event.target.value),
          }, projects.map(project => h('option', { key: project.path, value: project.path }, `${project.title} — ${project.path}`))),
          h('div', { className: 'dshmem-side-top' },
            h('button', {
              type: 'button',
              className: 'dshmem-newbtn',
              onClick: requestCreate,
              disabled: busy,
            }, h(PlusIcon), h('span', null, t('newNote')))),
          h('div', { className: autoClass, title: autoTitle },
            h('span', { className: 'dshmem-autodot', 'aria-hidden': true }),
            h('span', { className: 'dshmem-autotext' }, autoText)),
          automation.enabled && h('div', { className: 'dshmem-autocost', title: t('autoCostHint') }, t('autoCostHint')),
          canRestoreSummary && h('button', {
            type: 'button',
            className: 'dshmem-restorebtn',
            title: t('restoreSummary'),
            onClick: () => { void restoreBackup('summary') },
          }, t('restoreSummary')),
          canRestoreHandbook && h('button', {
            type: 'button',
            className: 'dshmem-restorebtn',
            title: t('restoreHandbook'),
            onClick: () => { void restoreBackup('handbook') },
          }, t('restoreHandbook')),
          GROUPS.map(group => {
            const entries = files.filter(file => file.kind === group.kind)
            return h('div', { key: group.kind, className: 'dshmem-group' },
              h('div', { className: 'dshmem-grouplabel' }, t(group.label)),
              entries.length === 0 && group.empty !== undefined
                ? h('div', { className: 'dshmem-emptygroup' }, t(group.empty))
                : entries.map(file => h('button', {
                  key: file.path,
                  type: 'button',
                  className: `dshmem-file${file.path === currentPath ? ' is-active' : ''}`,
                  title: file.path,
                  'aria-current': file.path === currentPath ? 'true' : undefined,
                  onClick: () => requestSwitch(file.path),
                }, displayName(file))))
          }),
          h('div', { className: 'dshmem-sidepath' },
            h('div', { className: 'dshmem-sidepath-label' }, t('dataFolder')),
            h('div', null, root)))
      }

      function renderEditor() {
        if (currentFile === null) {
          return h('main', { className: 'dshmem-main' },
            h('div', { className: 'dshmem-state' }, h('div', null, t('noFile'))))
        }
        const isSummary = currentFile.kind === 'summary'
        const overLimit = isSummary && content.length > maxSummaryChars
        const canDelete = currentFile.kind !== 'summary' && currentFile.kind !== 'handbook'
        const meta = fileMeta ?? currentFile
        return h('main', { className: 'dshmem-main' },
          h('div', { className: 'dshmem-mainhead' },
            h('div', { className: 'dshmem-filepath', title: currentPath }, currentPath),
            h('span', { className: 'dshmem-kind' }, t(KIND_LABEL[currentFile.kind] ?? 'kindNote'))),
          h('div', { className: 'dshmem-mainbody' },
            h('p', { className: 'dshmem-hint', id: 'alice-memory-file-hint' }, t(KIND_HINT[currentFile.kind] ?? 'noteHint')),
            isSummary && h('p', { className: `dshmem-limit${overLimit ? ' is-over' : ''}` },
              tf(t, overLimit ? 'summaryOverLimit' : 'summaryLimit', { max: maxSummaryChars })),
            h('div', { className: 'dshmem-editorwrap' },
              h('textarea', {
                className: 'dshmem-editor',
                value: content,
                onChange: event => {
                  setContent(event.target.value)
                  if (message !== null) setMessage(null)
                },
                onKeyDown: onEditorKeyDown,
                spellCheck: false,
                wrap: 'soft',
                readOnly: busy,
                'aria-label': `${t('editorLabel')} — ${currentPath}`,
                'aria-describedby': 'alice-memory-file-hint',
              })),
            h('div', { className: 'dshmem-actionbar' },
              h('div', { className: 'dshmem-status', 'aria-live': 'polite' },
                message !== null
                  ? h('span', { className: `dshmem-message-${message.tone}`, role: message.tone === 'error' ? 'alert' : undefined }, message.text)
                  : isDirty
                    ? [h('span', { key: 'dot', className: 'dshmem-dot', 'aria-hidden': true }), h('span', { key: 'text' }, t('unsavedMark'))]
                    : h('span', null,
                      tf(t, 'updated', { time: formatTime(meta.updatedAt) }),
                      h('span', { className: 'dshmem-rev' }, ` · ${tf(t, 'revision', { revision: revision.slice(0, 8) })}`))),
              canDelete && h('button', {
                type: 'button',
                className: 'dshmem-btn dshmem-btn-danger',
                onClick: requestDelete,
                disabled: busy,
              }, t('delete')),
              h('button', {
                type: 'button',
                className: 'dshmem-btn',
                onClick: () => { setContent(original); setMessage(null) },
                disabled: !isDirty || busy,
              }, t('discard')),
              h('button', {
                type: 'button',
                className: 'dshmem-btn dshmem-btn-primary',
                onClick: () => { void saveCurrent() },
                disabled: !isDirty || busy,
              }, busy ? t('saving') : t('save')))))
      }

      function renderConfirm() {
        if (confirm === null) return null
        if (confirm.type === 'delete') {
          return h('div', { className: 'dshmem-confirmwrap', 'data-dshmem-confirm': 'true' },
            h('div', { className: 'dshmem-confirm', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'alice-memory-confirm-title' },
              h('h3', { id: 'alice-memory-confirm-title', className: 'dshmem-confirm-title' }, t('confirmDeleteTitle')),
              h('p', { className: 'dshmem-confirm-body' }, confirm.dirty ? t('confirmDeleteDirtyBody') : t('confirmDeleteBody')),
              h('div', { className: 'dshmem-confirm-actions' },
                h('button', { type: 'button', className: 'dshmem-btn', onClick: () => setConfirm(null) }, t('cancel')),
                h('button', { type: 'button', className: 'dshmem-btn dshmem-btn-danger', onClick: confirmDelete }, t('deleteFile')))))
        }
        return h('div', { className: 'dshmem-confirmwrap', 'data-dshmem-confirm': 'true' },
          h('div', { className: 'dshmem-confirm', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'alice-memory-confirm-title' },
            h('h3', { id: 'alice-memory-confirm-title', className: 'dshmem-confirm-title' }, t('confirmUnsavedTitle')),
            h('p', { className: 'dshmem-confirm-body' }, t('confirmUnsavedBody')),
            h('div', { className: 'dshmem-confirm-actions' },
              h('button', { type: 'button', className: 'dshmem-btn', onClick: () => setConfirm(null) }, t('cancel')),
              h('button', { type: 'button', className: 'dshmem-btn', onClick: () => { void discardAndContinue() } }, t('discardAndContinue')),
              h('button', { type: 'button', className: 'dshmem-btn dshmem-btn-primary', onClick: () => { void saveAndContinue() } }, t('saveAndContinue')))))
      }

      return ReactDOM.createPortal(
        h('div', {
          className: 'dshmem-overlay',
          onMouseDown: event => {
            if (event.target === event.currentTarget) requestClose()
          },
        },
        h('section', {
          ref: dialogRef,
          tabIndex: -1,
          className: 'dshmem-dialog',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': 'alice-memory-title',
          'aria-busy': busy || phase === 'loading' ? 'true' : undefined,
        },
        renderHeader(),
        phase === 'loading'
          ? h('div', { className: 'dshmem-state' }, h('div', null, t('loading')))
          : phase === 'error'
            ? h('div', { className: 'dshmem-state' },
              h('div', { className: 'dshmem-state-title dshmem-state-error' }, t('loadFailed')),
              h('div', null, loadError),
              h('button', { type: 'button', className: 'dshmem-btn dshmem-btn-primary', onClick: () => setLoadNonce(value => value + 1) }, t('retry')))
            : h('div', { className: 'dshmem-body' }, renderSidebar(), renderEditor()),
        renderConfirm())),
        document.body,
      )
    }

    function MemoryEntry(props) {
      const t = props.t ?? (key => key)
      const [open, setOpen] = React.useState(false)
      const triggerRef = React.useRef(null)
      const closePanel = React.useCallback(() => {
        setOpen(false)
        window.requestAnimationFrame(() => triggerRef.current?.focus())
      }, [])
      return h(React.Fragment, null,
        h('style', null, STYLES),
        h('button', {
          ref: triggerRef,
          type: 'button',
          className: 'dshmem-trigger',
          title: t('open'),
          'aria-label': t('open'),
          'aria-haspopup': 'dialog',
          'aria-expanded': open,
          'data-alice-memory-trigger': 'true',
          onClick: () => setOpen(true),
        }, h(MemoryGlyph, { size: 18 })),
        open ? ReactDOM.createPortal(h(MemoryPanel, { t, onClose: closePanel }), document.body) : null)
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en: EN, zh: ZH, 'zh-Hans': ZH, 'zh-CN': ZH }), 'alice-memory: dictionaries')
        ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
          name: 'sidebar.footer.action',
          id: 'alice-memory',
          order: 0,
          inject: () => ({ t: ctx.locale.bind(NS) }),
        }, MemoryEntry))
      },
    }
  },
})

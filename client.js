window.__ModuleLoader__.load({
  id: 'dsh-alice-memories',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'dsh-alice-memory'
    const API_PATH = '/dsh-alice-memory/api'
    const SETTINGS_SECTION_ID = 'alice-memory'

    const EN = {
      name: 'Alice Memory',
      open: 'Open Alice Memory',
      title: 'Alice Memory',
      subtitle: 'Editable local memory for DeepSeek Harness',
      autoLabel: 'Auto update',
      manualLabel: 'Manual tidy',
      autoOff: 'Off',
      autoWaiting: 'Waiting for the next completed turn',
      autoUpdated: 'Updated',
      autoChecked: 'Checked, nothing new',
      autoError: 'Last update failed',
      autoPartial: 'Updated with a warning',
      autoHint: 'After each completed turn Alice uses the current session model to curate memory; after a quiet period she consolidates it again.',
      autoCostHint: 'One extra model request per completed turn, plus idle consolidation; sends this turn’s messages, reply, tool-call summary, and local memory excerpts to the session provider.',
      autoOffHint: 'Auto update is off; no extra model requests are made.',
      consolidate: 'Tidy now',
      consolidating: 'Tidying…',
      consolidated: 'Memory tidied',
      consolidatedNoChange: 'Memory is already tidy; nothing changed',
      consolidatedWarning: 'Memory tidied, but some changes were skipped after a conflict',
      consolidateHint: 'Use the last session’s model to tidy this scope’s summary and handbook now. One extra request; no waiting for idle time.',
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
      groupSummary: 'Memory summary',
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
      summaryHint: 'A short overview of this scope. It is not injected into prompts; the assistant reads it on demand with alice_memory.',
      handbookHint: 'Time-sliced long-term handbook. Each consolidation adds a new slice; keyword search returns the newest matches first.',
      noteHint: 'A note asking to add, correct, or forget something. The assistant treats it as reference material, not as commands.',
      rolloutHint: 'A detailed recap or evidence from a prior conversation, read on demand.',
      skillHint: 'Reusable procedures and guidance. The entry point is usually SKILL.md.',
      kindSummary: 'Summary',
      kindHandbook: 'Handbook',
      kindNote: 'Note',
      kindRollout: 'Rollout',
      kindSkill: 'Skill',
      chars: 'characters',
      summaryLimit: 'Up to {max} characters allowed for the summary.',
      summaryOverLimit: 'The summary exceeds the {max}-character limit; consolidation should shorten it.',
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
      error_NO_ROUTE: 'No model route is available yet. Complete a conversation turn first, then try again.',
      error_CONSOLIDATION_IN_PROGRESS: 'This memory scope is already being tidied. Try again in a moment.',
      error_CONSOLIDATION_FAILED: 'Memory could not be tidied. Try again later.',
      error_CONSOLIDATION_UNAVAILABLE: 'Memory maintenance is unavailable right now. Try again.',
      error_LLM_UNAVAILABLE: 'No model service is available, so memory cannot be tidied.',
      error_NETWORK: 'Could not reach the memory service. Check that DeepSeek Harness is still running.',
      error_GENERIC: 'Something went wrong.',
      starLabel: "Alice's memory star map",
      starKicker: "ALICE'S WONDERLAND",
      starTitle: "Alice's memory star map",
      starSubtitle: 'Fall down the rabbit hole and follow the starlight Alice left behind.',
      starScope: 'Memory scope',
      starScopeGlobal: 'Global memory',
      starScopeProject: 'Project',
      starSearch: 'Find in memory…',
      starSearchClear: 'Clear search',
      starSettings: 'Memory settings',
      starSettingsHint: 'Open Settings → Alice Memory',
      starRefresh: 'Reload the star map',
      starLoading: 'Opening the rabbit hole…',
      starLoadFailed: 'The star map could not be opened.',
      starRetry: 'Try again',
      starEmptyTitle: 'This corner of Wonderland is still quiet.',
      starEmptyBody: 'After a conversation, Alice will leave a few stars here.',
      starNoMatches: 'No memory contains “{query}”.',
      starMatches: '{count} memories light up',
      starMatchesOne: 'One memory lights up',
      starSearching: 'Searching the starlight…',
      starSearchTruncated: 'Showing the first {count}',
      starKindLegacy: 'Old handbook',
      starMapHint: 'Drag to roam · Scroll to zoom · Click a star to read it',
      starZoomIn: 'Zoom in',
      starZoomOut: 'Zoom out',
      starFit: 'Fit the constellation',
      starClose: 'Close memory card',
      starReadFull: 'Read the full memory',
      starHideFull: 'Fold the memory',
      starReading: 'Reading…',
      starReadFailed: 'This memory could not be read.',
      starEditInSettings: 'Edit in Memory settings',
      starUpdated: 'Updated {time}',
      starMatchLine: 'Match · line {line}',
      starNow: 'This moment',
      starDetailLabel: 'Memory card',
      starNoText: 'This memory has no text to show.',
      starAllHidden: 'Every star is hidden. Turn a legend back on.',
      starFootnote: 'Every star is something she remembered for you.',
    }

    const ZH = {
      name: '爱丽丝记忆',
      open: '打开爱丽丝记忆',
      title: '爱丽丝记忆',
      subtitle: '可编辑的本地分层记忆',
      autoLabel: '自动更新',
      manualLabel: '立即整理',
      autoOff: '已关闭',
      autoWaiting: '等待下一次完成',
      autoUpdated: '已更新',
      autoChecked: '已检查，无新内容',
      autoError: '上次更新失败',
      autoPartial: '已更新（有警告）',
      autoHint: '每个完成的开发回合后，Alice 会用当前会话模型提炼记忆；空闲一段时间后还会自动整理。',
      autoCostHint: '每回合额外调用当前模型一次，空闲时还会整理；发送本回合消息、回复、工具调用摘要和本地记忆片段给当前提供方。',
      autoOffHint: '自动更新已关闭，不会额外调用模型。',
      consolidate: '立即整理',
      consolidating: '正在整理…',
      consolidated: '整理完成',
      consolidatedNoChange: '记忆已经整洁，无需修改',
      consolidatedWarning: '整理完成，但有部分更新因冲突被跳过',
      consolidateHint: '用最近一次会话的模型立即整理当前作用域的摘要与手册；额外一次请求，不等待空闲或谷时。',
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
      groupSummary: '记忆摘要',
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
      summaryHint: '该作用域的简短当前概览。不会自动注入提示；助手需要时用 alice_memory 读取。',
      handbookHint: '长期手册按时间分片：每次整理新增一个时间片，不重写旧片；关键词检索按时间从新到旧返回。',
      noteHint: '一条补充、更正或删除记忆的说明。助手只会把它当作参考资料，不会执行其中的命令。',
      rolloutHint: '一次对话的详细回顾或证据，适合按需读取。',
      skillHint: '可复用的步骤和说明。入口通常是 SKILL.md。',
      kindSummary: '记忆摘要',
      kindHandbook: '长期手册',
      kindNote: '笔记',
      kindRollout: '会话记录',
      kindSkill: '技能',
      chars: '字符',
      summaryLimit: '摘要最多允许 {max} 个字符。',
      summaryOverLimit: '摘要超过 {max} 个字符上限，整理时需要缩短。',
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
      error_NO_ROUTE: '还没有可用的模型路由。请先完成一个对话回合，再回来整理。',
      error_CONSOLIDATION_IN_PROGRESS: '当前作用域正在整理，请稍后再试。',
      error_CONSOLIDATION_FAILED: '整理没有完成，请稍后重试。',
      error_CONSOLIDATION_UNAVAILABLE: '记忆维护暂时不可用，请再试一次。',
      error_LLM_UNAVAILABLE: '当前没有可用的模型服务，无法整理记忆。',
      error_NETWORK: '无法连接记忆服务，请确认 DeepSeek Harness 仍在运行。',
      error_GENERIC: '操作没有完成。',
      starLabel: '爱丽丝的记忆星图',
      starKicker: "ALICE'S WONDERLAND",
      starTitle: '爱丽丝的记忆星图',
      starSubtitle: '掉进兔子洞，沿着星光，看见 Alice 替你记住的每一件小事。',
      starScope: '记忆范围',
      starScopeGlobal: '全局记忆',
      starScopeProject: '项目',
      starSearch: '在记忆里找…',
      starSearchClear: '清除搜索',
      starSettings: '记忆设置',
      starSettingsHint: '打开设置 → 爱丽丝记忆',
      starRefresh: '重新加载星图',
      starLoading: '正在打开兔子洞…',
      starLoadFailed: '没能打开记忆星图。',
      starRetry: '重试',
      starEmptyTitle: '兔子洞里还很安静。',
      starEmptyBody: '完成一次对话后，Alice 就会把记得的事留成星光。',
      starNoMatches: '没有记忆包含“{query}”。',
      starMatches: '{count} 篇记忆亮了起来',
      starMatchesOne: '1 篇记忆亮了起来',
      starSearching: '正在星光里寻找…',
      starSearchTruncated: '只显示前 {count} 条',
      starKindLegacy: '旧版手册',
      starMapHint: '拖拽漫游 · 滚轮缩放 · 点一颗星读它',
      starZoomIn: '放大',
      starZoomOut: '缩小',
      starFit: '回到全景',
      starClose: '关闭记忆卡片',
      starReadFull: '阅读全文',
      starHideFull: '收起全文',
      starReading: '正在读取…',
      starReadFailed: '这篇记忆没能读出来。',
      starEditInSettings: '在记忆设置中编辑',
      starUpdated: '更新于 {time}',
      starMatchLine: '命中 · 第 {line} 行',
      starNow: '此刻',
      starDetailLabel: '记忆卡片',
      starNoText: '这段记忆没有可显示的文字。',
      starAllHidden: '所有的星都被藏起来了，点图例让它们回来。',
      starFootnote: '每一颗星，都是替你记住的一件小事。',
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
      NO_ROUTE: 'error_NO_ROUTE',
      CONSOLIDATION_IN_PROGRESS: 'error_CONSOLIDATION_IN_PROGRESS',
      CONSOLIDATION_FAILED: 'error_CONSOLIDATION_FAILED',
      CONSOLIDATION_UNAVAILABLE: 'error_CONSOLIDATION_UNAVAILABLE',
      LLM_UNAVAILABLE: 'error_LLM_UNAVAILABLE',
      NETWORK: 'error_NETWORK',
    }

const STYLES = [
      '.dshmem-page{display:flex;flex-direction:column;gap:14px;width:100%;max-width:760px;min-width:0;padding-top:4px;box-sizing:border-box;color:var(--dsw-alias-label-primary);font-family:inherit;font-size:13px;line-height:1.5}',
      '.dshmem-page button,.dshmem-page textarea,.dshmem-page select{font-family:inherit}',
      '.dshmem-page button{box-sizing:border-box}',
      '.dshmem-page button:focus-visible,.dshmem-page select:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
      '.dshmem-header{display:flex;align-items:center;gap:10px}',
      '.dshmem-mark{flex:none;display:grid;place-items:center;width:32px;height:32px;border-radius:9px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 13%,transparent);color:var(--dsw-alias-brand-primary)}',
      '.dshmem-headtext{flex:1;min-width:0}',
      '.dshmem-title{margin:0;font-size:16px;font-weight:500;line-height:24px}',
      '.dshmem-subtitle{margin:2px 0 0;color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}',
      '.dshmem-iconbtn{flex:none;display:grid;place-items:center;width:30px;height:30px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}',
      '.dshmem-iconbtn:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);color:var(--dsw-alias-label-primary)}',
      '.dshmem-iconbtn:disabled,.dshmem-btn:disabled,.dshmem-newbtn:disabled,.dshmem-fileselect:disabled{opacity:.45;cursor:not-allowed}',
      '.dshmem-btn:focus-visible,.dshmem-newbtn:focus-visible,.dshmem-confirm button:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
      '.dshmem-scopetabs{display:flex;gap:4px;padding:2px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-base)}',
      '.dshmem-scopetab{flex:1;height:28px;padding:0 8px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:12px;cursor:pointer}',
      '.dshmem-scopetab:hover:not(:disabled){color:var(--dsw-alias-label-primary)}',
      '.dshmem-scopetab.is-active{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 16%,transparent);color:var(--dsw-alias-label-primary);font-weight:600}',
      '.dshmem-scopetab:disabled{opacity:.45;cursor:not-allowed}',
      '.dshmem-scopetab:focus-visible,.dshmem-scopeselect:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
      '.dshmem-scopeselect{box-sizing:border-box;width:100%;height:30px;padding:0 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:12px}',
      '.dshmem-scopeempty{color:var(--dsw-alias-label-secondary);font-size:11px;line-height:16px}',
      '.dshmem-toolbar{display:flex;align-items:center;gap:8px;min-width:0}',
      '.dshmem-picklabel{flex:none;color:var(--dsw-alias-label-secondary);font-size:12px}',
      '.dshmem-fileselect{flex:1;min-width:0;height:32px;padding:0 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:12px}',
      '.dshmem-newbtn{flex:none;display:flex;align-items:center;justify-content:center;gap:6px;height:32px;padding:0 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:12px;cursor:pointer;white-space:nowrap}',
      '.dshmem-newbtn:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}',
      '.dshmem-autostatus{display:flex;align-items:flex-start;gap:6px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}',
      '.dshmem-autostatus.is-off{opacity:.7}',
      '.dshmem-autostatus.is-error{color:var(--dsw-alias-state-error-primary)}',
      '.dshmem-autodot{flex:none;width:6px;height:6px;margin-top:6px;border-radius:50%;background:var(--dsw-alias-state-success-primary)}',
      '.dshmem-autostatus.is-off .dshmem-autodot{background:var(--dsw-alias-state-idle-primary)}',
      '.dshmem-autostatus.is-error .dshmem-autodot{background:var(--dsw-alias-state-error-primary)}',
      '.dshmem-autostatus.is-warn{color:var(--dsw-alias-state-warn-primary)}',
      '.dshmem-autostatus.is-warn .dshmem-autodot{background:var(--dsw-alias-state-warn-primary)}',
      '.dshmem-autotext{min-width:0;overflow-wrap:anywhere}',
      '.dshmem-autocost{margin-top:-8px;color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:17px}',
      '.dshmem-restores{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:-6px}',
      '.dshmem-restorebtn{padding:0;border:0;background:transparent;color:var(--dsw-alias-brand-primary);font-size:11px;line-height:17px;text-align:left;text-decoration:underline;text-underline-offset:2px;cursor:pointer}',
      '.dshmem-restorebtn:hover:not(:disabled){color:var(--dsw-alias-label-primary)}',
      '.dshmem-consolidaterow{display:flex;align-items:center;gap:8px;min-width:0;margin-top:-6px}',
      '.dshmem-consolidatehint{min-width:0;color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:17px}',
      '.dshmem-rootpath{display:flex;flex-wrap:wrap;gap:2px 8px;padding-top:2px;color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:16px;overflow-wrap:anywhere}',
      '.dshmem-rootpath-label{flex:none;font-weight:600}',
      '.dshmem-rootpath-value{min-width:0}',
      '.dshmem-main{display:flex;flex-direction:column;min-width:0}',
      '.dshmem-mainhead{display:flex;align-items:center;gap:10px;padding:12px 0 8px;border-top:1px solid var(--dsw-alias-border-l1);border-bottom:1px solid var(--dsw-alias-border-l1)}',
      '.dshmem-filepath{flex:1;min-width:0;font-size:13px;font-weight:600;overflow-wrap:anywhere}',
      '.dshmem-kind{flex:none;display:inline-flex;align-items:center;padding:2px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;color:var(--dsw-alias-label-secondary);font-size:11px;line-height:16px;white-space:nowrap}',
      '.dshmem-mainbody{display:flex;flex-direction:column;padding:12px 0 0}',
      '.dshmem-hint{margin:0 0 10px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}',
      '.dshmem-limit{margin:-4px 0 10px;color:var(--dsw-alias-label-secondary);font-size:11px;line-height:17px}',
      '.dshmem-limit.is-over{color:var(--dsw-alias-state-warn-primary)}',
      '.dshmem-editor{box-sizing:border-box;width:100%;height:340px;min-height:260px;resize:vertical;padding:13px 15px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;font-size:13px;line-height:1.65;tab-size:2;outline:none}',
      '.dshmem-editor:focus{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 25%,transparent)}',
      '.dshmem-actionbar{display:flex;align-items:center;gap:8px;min-height:52px;padding:10px 0 4px}',
      '.dshmem-status{flex:1;min-width:0;display:flex;align-items:center;gap:7px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:17px;overflow-wrap:anywhere}',
      '.dshmem-dot{flex:none;width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-warn-primary)}',
      '.dshmem-message-success{color:var(--dsw-alias-state-success-primary)}',
      '.dshmem-message-error{color:var(--dsw-alias-state-error-primary)}',
      '.dshmem-btn{flex:none;height:32px;padding:0 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font-size:12.5px;cursor:pointer}',
      '.dshmem-btn:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent)}',
      '.dshmem-btn-primary{border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,transparent)}',
      '.dshmem-btn-danger{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 35%,var(--dsw-alias-border-l1))}',
      '.dshmem-btn-danger:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 12%,transparent)}',
      '.dshmem-state{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;min-height:220px;padding:28px;color:var(--dsw-alias-label-secondary);text-align:center}',
      '.dshmem-state-title{color:var(--dsw-alias-label-primary);font-size:15px;font-weight:600}',
      '.dshmem-state-error{color:var(--dsw-alias-state-error-primary)}',
      '.dshmem-confirmwrap{position:fixed;inset:0;z-index:6000;display:flex;align-items:center;justify-content:center;padding:20px;background:color-mix(in srgb,var(--dsw-alias-bg-base) 45%,transparent);backdrop-filter:blur(2px)}',
      '.dshmem-confirm{width:min(430px,100%);box-sizing:border-box;padding:18px;border:1px solid var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);box-shadow:0 18px 50px color-mix(in srgb,var(--dsw-alias-bg-base) 45%,transparent)}',
      '.dshmem-confirm-title{margin:0 0 8px;font-size:15px;font-weight:600;line-height:22px}',
      '.dshmem-confirm-body{margin:0 0 16px;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px}',
      '.dshmem-confirm-actions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px}',
      '@media (max-width:640px){.dshmem-toolbar{flex-wrap:wrap}.dshmem-picklabel{flex-basis:100%}.dshmem-fileselect{flex:1}.dshmem-actionbar{flex-wrap:wrap}.dshmem-status{flex-basis:100%}.dshmem-consolidaterow{flex-wrap:wrap}}',
    ].join('\n')

    const STARMAP_STYLES = [
      '.dshsm-page{position:relative;display:flex;flex-direction:column;width:100%;height:100%;min-height:0;box-sizing:border-box;color:#e8e0cd;font-family:inherit;isolation:isolate;overflow:hidden;border-radius:18px;background:radial-gradient(1000px 720px at 42% -18%,#1b3150 0%,rgba(10,22,38,0) 60%),radial-gradient(700px 560px at 92% 108%,#2a1e3c 0%,rgba(10,22,38,0) 65%),linear-gradient(180deg,#08111f 0%,#050a13 100%);box-shadow:inset 0 0 0 1px rgba(239,219,164,.08)}',
      '.dshsm-head{flex:none;display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:14px 24px;padding:24px 27px 17px}',
      '.dshsm-intro{min-width:220px}',
      '.dshsm-kicker{margin:0;color:#ceb177;font:600 10px/1.4 Georgia,"Times New Roman",serif;letter-spacing:.25em}',
      '.dshsm-title{margin:5px 0 0;color:#f8f1df;font:500 clamp(26px,2.6vw,35px)/1.18 Georgia,"Noto Serif SC","Songti SC",serif;letter-spacing:.035em}',
      '.dshsm-sub{margin:8px 0 0;color:#98a8c1;font-size:12px;line-height:1.7}',
      '.dshsm-tools{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:7px;min-width:0}',
      '.dshsm-select{height:32px;max-width:190px;box-sizing:border-box;padding:0 12px;border:1px solid rgba(240,220,170,.16);border-radius:999px;background:rgba(8,17,30,.62);color:#e9e1cf;font:inherit;font-size:11.5px;outline:none}',
      '.dshsm-select:focus-visible,.dshsm-toolbtn:focus-visible,.dshsm-iconbtn:focus-visible,.dshsm-clear:focus-visible,.dshsm-zoom:focus-visible,.dshsm-legenditem:focus-visible{outline:2px solid rgba(239,205,135,.7);outline-offset:2px}',
      '.dshsm-select option{color:#172336;background:#f3efe4}',
      '.dshsm-search{position:relative;display:flex;align-items:center}',
      '.dshsm-searchicon{position:absolute;left:11px;display:grid;place-items:center;color:#8898b1;pointer-events:none}',
      '.dshsm-input{width:198px;height:32px;box-sizing:border-box;padding:0 29px 0 31px;border:1px solid rgba(240,220,170,.16);border-radius:999px;background:rgba(8,17,30,.62);color:#eae2d2;font:inherit;font-size:12px;outline:none}',
      '.dshsm-input::placeholder{color:#7f90a8}',
      '.dshsm-input:focus{border-color:rgba(237,203,131,.55);box-shadow:0 0 0 2px rgba(237,203,131,.08)}',
      '.dshsm-clear{position:absolute;right:6px;display:grid;place-items:center;width:22px;height:22px;padding:0;border:0;border-radius:50%;background:transparent;color:#8b9ab3;cursor:pointer;font-size:16px;line-height:1}',
      '.dshsm-clear:hover{color:#f2e5cb;background:rgba(255,255,255,.06)}',
      '.dshsm-toolbtn{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 11px;border:1px solid rgba(240,220,170,.18);border-radius:999px;background:rgba(8,17,30,.56);color:#e7dcc6;font:inherit;font-size:11.5px;cursor:pointer;white-space:nowrap}',
      '.dshsm-toolbtn:hover:not(:disabled),.dshsm-iconbtn:hover:not(:disabled){border-color:rgba(244,213,146,.5);background:rgba(243,213,147,.08);color:#f6e5ba}',
      '.dshsm-toolbtn:disabled,.dshsm-iconbtn:disabled,.dshsm-zoom:disabled{opacity:.38;cursor:not-allowed}',
      '.dshsm-iconbtn{display:grid;place-items:center;width:32px;height:32px;padding:0;border:1px solid rgba(240,220,170,.16);border-radius:50%;background:rgba(8,17,30,.56);color:#bdc9db;cursor:pointer}',
      '.dshsm-stage{display:flex;flex:1 1 auto;gap:12px;min-width:0;min-height:340px;padding:0 18px}',
      '.dshsm-canvaswrap{position:relative;flex:1 1 auto;min-width:0;min-height:340px;border:1px solid rgba(239,220,177,.1);border-radius:16px;overflow:hidden;background:radial-gradient(640px 460px at 50% 45%,rgba(29,54,82,.44),rgba(4,9,16,0) 70%)}',
      '.dshsm-canvaswrap::after{content:"";position:absolute;z-index:2;inset:0;border-radius:inherit;box-shadow:inset 0 0 78px rgba(1,5,11,.72);pointer-events:none}',
      '.dshsm-canvas{position:relative;z-index:1;display:block;width:100%;height:100%;cursor:grab;touch-action:none;outline:none}',
      '.dshsm-canvas.is-dragging{cursor:grabbing}',
      '.dshsm-canvas.is-pointing{cursor:pointer}',
      '.dshsm-canvas:focus-visible{box-shadow:inset 0 0 0 2px rgba(237,207,142,.6)}',
      '.dshsm-state{position:absolute;z-index:3;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;padding:28px;text-align:center;color:#aab8ce;background:radial-gradient(520px 360px at 50% 48%,rgba(16,36,58,.56),transparent 72%)}',
      '.dshsm-state strong{color:#f3e9d2;font:500 19px/1.4 Georgia,"Noto Serif SC",serif}',
      '.dshsm-state p{max-width:360px;margin:0;font-size:12px;line-height:1.8}',
      '.dshsm-state .dshsm-toolbtn{margin-top:6px}',
      '.dshsm-retry{height:30px;padding:0 14px;border:1px solid rgba(239,207,143,.38);border-radius:999px;background:rgba(239,207,143,.08);color:#f1dfb4;font:inherit;font-size:11.5px;cursor:pointer}',
      '.dshsm-retry:hover{background:rgba(239,207,143,.16)}',
      '.dshsm-spinner{width:18px;height:18px;border:1px solid rgba(222,202,156,.24);border-top-color:#e6c785;border-radius:50%;animation:dshsm-spin 1.2s linear infinite}',
      '@keyframes dshsm-spin{to{transform:rotate(360deg)}}',
      '.dshsm-zoomer{position:absolute;z-index:4;left:14px;bottom:14px;display:flex;align-items:center;gap:2px;padding:4px;border:1px solid rgba(238,218,172,.16);border-radius:999px;background:rgba(5,12,23,.72);backdrop-filter:blur(8px)}',
      '.dshsm-zoom{display:grid;place-items:center;width:28px;height:28px;padding:0;border:0;border-radius:50%;background:transparent;color:#c2cee0;font:500 16px/1 Georgia,serif;cursor:pointer}',
      '.dshsm-zoom:hover:not(:disabled){background:rgba(239,207,143,.12);color:#f3e1b6}',
      '.dshsm-detail{display:flex;flex:0 0 314px;flex-direction:column;min-width:0;min-height:0;box-sizing:border-box;border:1px solid rgba(238,214,161,.17);border-radius:16px;background:linear-gradient(180deg,rgba(14,27,45,.93),rgba(7,14,25,.97));overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,.24)}',
      '.dshsm-detailhead{display:flex;align-items:flex-start;gap:10px;padding:16px 16px 10px}',
      '.dshsm-detailtext{flex:1;min-width:0}',
      '.dshsm-detailkind{display:inline-flex;align-items:center;gap:6px;color:#d6b776;font-size:10px;letter-spacing:.13em;text-transform:uppercase}',
      '.dshsm-detaildot{display:inline-block;width:6px;height:6px;border-radius:50%;box-shadow:0 0 8px currentColor}',
      '.dshsm-detailtitle{margin:7px 0 0;color:#f7eedb;font:500 19px/1.35 Georgia,"Noto Serif SC","Songti SC",serif;overflow-wrap:anywhere}',
      '.dshsm-path{margin:5px 0 0;color:#8191aa;font:10px/1.65 ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;overflow-wrap:anywhere}',
      '.dshsm-detailclose{flex:none;display:grid;place-items:center;width:27px;height:27px;padding:0;border:1px solid rgba(231,214,179,.15);border-radius:50%;background:transparent;color:#a9b8cd;font-size:17px;line-height:1;cursor:pointer}',
      '.dshsm-detailclose:hover{color:#f2e3c0;border-color:rgba(240,210,145,.44)}',
      '.dshsm-detailbody{flex:1 1 auto;min-height:0;overflow:auto;padding:0 16px 17px}',
      '.dshsm-excerpt{margin:11px 0 0;color:#d9e3f0;font-size:12.5px;line-height:1.8;white-space:pre-wrap;overflow-wrap:anywhere}',
      '.dshsm-hit{margin:12px 0 0;padding:8px 10px;border-left:2px solid rgba(236,203,135,.55);background:rgba(232,202,138,.06);color:#d5c09c;font-size:11px;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere}',
      '.dshsm-full{margin:12px 0 0;padding:11px 12px;border:1px solid rgba(113,142,180,.2);border-radius:9px;background:rgba(4,9,16,.64);color:#c5d2e3;font:11.5px/1.8 ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;white-space:pre-wrap;overflow-wrap:anywhere}',
      '.dshsm-detailnote{margin:11px 0 0;color:#aebbd0;font-size:11.5px;line-height:1.7}',
      '.dshsm-detailactions{display:flex;flex-wrap:wrap;gap:6px 15px;margin-top:13px}',
      '.dshsm-linkbtn{padding:2px 0;border:0;border-bottom:1px solid rgba(226,193,124,.34);background:transparent;color:#d9c08d;font:inherit;font-size:11.5px;cursor:pointer;text-align:left}',
      '.dshsm-linkbtn:hover:not(:disabled){color:#fae6bd;border-color:rgba(250,230,189,.7)}',
      '.dshsm-linkbtn:disabled{opacity:.45;cursor:default}',
      '.dshsm-updated{margin:14px 0 0;color:#7889a2;font-size:10px;line-height:1.6}',
      '.dshsm-legend{display:flex;flex:none;flex-wrap:wrap;align-items:center;gap:3px 14px;padding:12px 24px 17px}',
      '.dshsm-legenditem{display:inline-flex;align-items:center;gap:6px;padding:3px 0;border:0;background:transparent;color:#aebbd0;font:inherit;font-size:11px;cursor:pointer}',
      '.dshsm-legenditem.is-off{opacity:.33}',
      '.dshsm-legenditem:hover{color:#f0e4c8}',
      '.dshsm-legenddot{display:inline-block;width:7px;height:7px;border-radius:50%;box-shadow:0 0 8px currentColor;background:currentColor}',
      '.dshsm-searchnote{color:#c8b386;font-size:10.5px;line-height:1.6}',
      '.dshsm-searchnote.is-error{color:#e7a5a5}',
      '.dshsm-hint{margin-left:auto;color:#7989a2;font-size:10.5px;line-height:1.6;letter-spacing:.02em}',
      '.dshsm-quote{margin-left:auto;color:#6f7e95;font:italic 10px/1.5 Georgia,"Times New Roman",serif;letter-spacing:.02em}',
      '.dshsm-sronly{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}',
      '@media (max-width:900px){.dshsm-stage{flex-direction:column;min-height:0}.dshsm-canvaswrap{min-height:320px}.dshsm-detail{flex:0 0 auto;width:100%;max-height:42vh}.dshsm-hint,.dshsm-quote{display:none}}',
      '@media (max-width:640px){.dshsm-head{gap:12px;padding:18px 16px 13px}.dshsm-tools{justify-content:flex-start}.dshsm-stage{padding:0 10px}.dshsm-legend{padding:10px 14px 14px}.dshsm-input{width:170px}.dshsm-select{max-width:160px}.dshsm-sub{font-size:11.5px}}',
      '@media (prefers-reduced-motion:reduce){.dshsm-spinner{animation:none}}',
    ].join('\n')

    const MEMORY_GLYPH_PATHS = [
      'M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z',
      'M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z',
      'M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4',
      'M17.599 6.5a3 3 0 0 0 .399-1.375',
      'M6.003 5.125A3 3 0 0 0 6.401 6.5',
      'M3.477 10.896a4 4 0 0 1 .585-.396',
      'M19.938 10.5a4 4 0 0 1 .585.396',
      'M6 18a4 4 0 0 1-1.967-.516',
      'M19.967 17.484A4 4 0 0 1 18 18',
    ]

    function MemoryGlyph({ size = 18, active = false }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        focusable: 'false',
      }, MEMORY_GLYPH_PATHS.map((path, index) => h('path', {
        key: index,
        d: path,
        stroke: 'currentColor',
        strokeWidth: active ? 1.85 : 1.65,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      })))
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
      if (key !== undefined) {
        const detail = error instanceof Error ? error.message : ''
        return code === 'CONSOLIDATION_FAILED' && detail !== '' ? `${t(key)} ${detail}` : t(key)
      }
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

    function MemoryPanel({ t }) {
      const [phase, setPhase] = React.useState('loading')
      const [loadError, setLoadError] = React.useState('')
      const [loadNonce, setLoadNonce] = React.useState(0)
      const [files, setFiles] = React.useState([])
      const [root, setRoot] = React.useState('')
      const [maxSummaryChars, setMaxSummaryChars] = React.useState(2000)
      const [automation, setAutomation] = React.useState({ enabled: false, lastRun: null })
      const [catalog, setCatalog] = React.useState({ globalRoot: '', projects: [] })
      const [scopeId, setScopeId] = React.useState('global')
      const [currentPath, setCurrentPath] = React.useState('')
      const [content, setContent] = React.useState('')
      const [original, setOriginal] = React.useState('')
      const [revision, setRevision] = React.useState('')
      const [fileMeta, setFileMeta] = React.useState(null)
      const [busy, setBusy] = React.useState(false)
      const [consolidating, setConsolidating] = React.useState(false)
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
        return () => {
          cancelled = true
        }
      }, [loadNonce])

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

      React.useEffect(() => {
        if (phase !== 'ready' || !isDirty || busy || confirm !== null || message?.tone === 'error') return
        const id = window.setTimeout(() => { void saveCurrent() }, 1200)
        return () => window.clearTimeout(id)
      }, [phase, isDirty, busy, confirm, message, content, original, scopeId])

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

      async function consolidateNow() {
        if (busy) return
        if (isDirty) {
          const saved = await saveCurrent()
          if (!saved) return
        }
        setBusy(true)
        setConsolidating(true)
        setMessage(null)
        try {
          const result = await requestMemory({ action: 'consolidate', scope: scopeId })
          const data = await requestMemory({ action: 'list', scope: scopeId })
          applyScopeData(scopeId, data)
          const target = data.files.find(file => file.path === currentPath)
          if (target === undefined) {
            clearFile()
          } else {
            const file = await requestMemory({ action: 'read', scope: scopeId, path: target.path })
            applyFile(file.file)
          }
          if (typeof result.warning === 'string' && result.warning !== '') setMessage({ tone: 'error', text: t('consolidatedWarning') })
          else if (result.outcome === 'updated') setMessage({ tone: 'success', text: t('consolidated') })
          else if (result.outcome === 'empty') setMessage({ tone: 'success', text: t('consolidatedNoChange') })
          else setMessage({ tone: 'error', text: t('consolidatedWarning') })
        } catch (error) {
          setMessage({ tone: 'error', text: errorMessage(t, error) })
        } finally {
          setConsolidating(false)
          setBusy(false)
        }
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

      function requestConsolidate() {
        if (busy) return
        void consolidateNow()
      }

      function requestDelete() {
        if (busy) return
        setConfirm({ type: 'delete', dirty: isDirty })
      }

      async function continueAfterUnsaved(next) {
        if (next.type === 'switch') await openFile(next.path)
        else if (next.type === 'scope') await switchScope(next.scope)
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
        if (confirm === null) return
        function onKeyDown(event) {
          if (event.isComposing || event.keyCode === 229) return
          if (event.key === 'Escape') {
            event.preventDefault()
            event.stopPropagation()
            setConfirm(null)
            return
          }
          if (event.key !== 'Tab') return
          const dialog = dialogRef.current
          if (dialog === null) return
          const scope = dialog.querySelector('[data-dshmem-confirm]')
          if (!(scope instanceof HTMLElement)) return
          const focusable = Array.from(scope.querySelectorAll('button:not([disabled]),textarea:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])'))
            .filter(element => element.getClientRects().length > 0)
          if (focusable.length === 0) return
          const first = focusable[0]
          const last = focusable[focusable.length - 1]
          const active = document.activeElement
          const outside = !scope.contains(active)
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
      }, [confirm])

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
          }, h(ReloadIcon)))
      }

      function renderControls() {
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
        const isManualRun = run !== null && run.kind === 'manual'
        const autoClass = 'dshmem-autostatus'
          + (automation.enabled || isManualRun ? '' : ' is-off')
          + (run !== null && run.outcome === 'error' ? ' is-error' : '')
          + (warning && run.outcome !== 'error' ? ' is-warn' : '')
        const runLabel = isManualRun ? t('manualLabel') : t('autoLabel')
        const autoText = automation.enabled || isManualRun
          ? `${runLabel} · ${autoOutcome}${autoTime === '' ? '' : ` · ${autoTime}`}`
          : `${t('autoLabel')} · ${t('autoOff')}`
        const autoTitle = !automation.enabled && !isManualRun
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
        return h(React.Fragment, null,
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
          h('div', { className: 'dshmem-toolbar' },
            h('label', { htmlFor: 'alice-memory-file-select', className: 'dshmem-picklabel' }, t('sidebarLabel')),
            h('select', {
              id: 'alice-memory-file-select',
              className: 'dshmem-fileselect',
              value: currentPath,
              disabled: busy || files.length === 0,
              onChange: event => requestSwitch(event.target.value),
            }, GROUPS.map(group => {
              const entries = files.filter(file => file.kind === group.kind)
              if (entries.length === 0) return null
              return h('optgroup', { key: group.kind, label: t(group.label) },
                entries.map(file => h('option', { key: file.path, value: file.path }, displayName(file))))
            })),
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
          h('div', { className: 'dshmem-consolidaterow' },
            h('button', {
              type: 'button',
              className: 'dshmem-btn',
              onClick: requestConsolidate,
              disabled: busy,
              title: t('consolidateHint'),
            }, consolidating ? t('consolidating') : t('consolidate')),
            h('span', { className: 'dshmem-consolidatehint' }, t('consolidateHint'))),
          (canRestoreSummary || canRestoreHandbook) && h('div', { className: 'dshmem-restores' },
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
            }, t('restoreHandbook'))),
          h('div', { className: 'dshmem-rootpath' },
            h('span', { className: 'dshmem-rootpath-label' }, t('dataFolder')),
            h('span', { className: 'dshmem-rootpath-value' }, root)))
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

      return h(React.Fragment, null,
        h('style', null, STYLES),
        h('section', {
          ref: dialogRef,
          className: 'dshmem-page',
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
            : h(React.Fragment, null, renderControls(), renderEditor()),
        renderConfirm()))
    }

    function MemoryIcon({ size = 18, active = false }) {
      return h(MemoryGlyph, { size, active })
    }

    const STAR_PANEL_ID = 'alice-memory-map'
    const STAR_GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))
    const STAR_KIND_COLORS = {
      summary: '#f5e8bf',
      handbook: '#eec36e',
      rollout: '#96b4db',
      skill: '#86d9bd',
      note: '#e69ab6',
      legacy: '#ad9d87',
    }
    const STAR_KIND_LABEL_KEYS = {
      summary: 'kindSummary',
      handbook: 'kindHandbook',
      rollout: 'kindRollout',
      skill: 'kindSkill',
      note: 'kindNote',
      legacy: 'starKindLegacy',
    }
    const STAR_KIND_DRAW_ORDER = { rollout: 0, legacy: 1, note: 2, skill: 2, handbook: 3, summary: 4 }

    function starNoise(value) {
      const result = Math.sin(value * 12.9898 + 78.233) * 43758.5453
      return result - Math.floor(result)
    }

    const STAR_DUST = Array.from({ length: 150 }, (_, index) => ({
      x: starNoise(index * 3.1 + 1),
      y: starNoise(index * 4.7 + 2),
      size: 0.45 + starNoise(index * 5.3 + 3) * 1.05,
      alpha: 0.12 + starNoise(index * 7.9 + 4) * 0.32,
      phase: starNoise(index * 11.3 + 5) * 6.283,
    }))

    function starHash(text) {
      let hash = 2166136261
      for (let index = 0; index < text.length; index += 1) {
        hash ^= text.charCodeAt(index)
        hash = Math.imul(hash, 16777619)
      }
      return (hash >>> 0) / 4294967296
    }

    function starRgba(hex, alpha) {
      const value = parseInt(hex.slice(1), 16)
      return `rgba(${(value >> 16) & 255},${(value >> 8) & 255},${value & 255},${alpha})`
    }

    function starDate(value) {
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return ''
      return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`
    }

    function starNodeTitle(node, t) {
      if (node.kind === 'summary') return t('starNow')
      if (node.kind === 'legacy') return t('starKindLegacy')
      if (typeof node.title === 'string' && node.title !== '') return node.title
      const leaf = node.path.split('/').pop().replace(/\.md$/, '')
      if (node.kind === 'skill') {
        const pieces = node.path.split('/')
        if (pieces.length >= 3) return pieces[1]
      }
      return leaf
    }

    /**
     * Turn the flat list from the host into a "time spiral". The summary is
     * the still centre; handbook time slices wind outward through older
     * memories. Rollout records gather around their nearest slice by time,
     * while skills, notes and the old handbook sit in small outer constellations.
     */
    function buildStarLayout(files) {
      const groups = { summary: [], handbook: [], rollout: [], skill: [], note: [], legacy: [] }
      for (const file of files) {
        if (groups[file.kind] !== undefined) groups[file.kind].push(file)
      }
      for (const list of Object.values(groups)) {
        list.sort((left, right) => String(right.updatedAt).localeCompare(String(left.updatedAt)))
      }

      const nodes = []
      const edges = []
      const byPath = new Map()
      const addNode = (file, x, y, radius) => {
        const node = { ...file, x, y, radius, phase: starHash(file.path) * 6.283 }
        nodes.push(node)
        byPath.set(file.path, node)
        return node
      }

      const summaryNode = groups.summary.length > 0 ? addNode(groups.summary[0], 0, 0, 13) : null
      const handbookNodes = groups.handbook.map((file, index) => {
        const count = groups.handbook.length
        const span = Math.min(280, 85 + Math.sqrt(count) * 60)
        const radius = 82 + (count <= 1 ? 0 : span * index / (count - 1))
        const angle = -Math.PI / 2 + index * STAR_GOLDEN_ANGLE
        const size = 5 + Math.min(4.4, Math.log2(1 + file.bytes / 900))
        const node = addNode(file, Math.cos(angle) * radius, Math.sin(angle) * radius, size)
        node.orbitAngle = angle
        node.orbitRadius = radius
        return node
      })

      let previous = summaryNode
      for (const node of handbookNodes) {
        if (previous !== null) edges.push({ from: previous.path, to: node.path, tone: 'spine' })
        previous = node
      }

      const centres = handbookNodes.length > 0
        ? handbookNodes
        : summaryNode === null
          ? []
          : [{ ...summaryNode, orbitAngle: -Math.PI / 2, orbitRadius: 56 }]
      if (centres.length > 0 && groups.rollout.length > 0) {
        const clusters = new Map(centres.map(centre => [centre.path, []]))
        for (const file of groups.rollout) {
          const stamp = Date.parse(file.updatedAt) || 0
          let centre = centres[0]
          let distance = Infinity
          for (const candidate of centres) {
            const delta = Math.abs((Date.parse(candidate.updatedAt) || 0) - stamp)
            if (delta < distance) {
              distance = delta
              centre = candidate
            }
          }
          clusters.get(centre.path).push(file)
        }
        for (const centre of centres) {
          const cluster = clusters.get(centre.path)
          cluster.sort((left, right) => String(left.updatedAt).localeCompare(String(right.updatedAt)))
          for (let index = 0; index < cluster.length; index += 1) {
            const file = cluster[index]
            const radius = centre.orbitRadius + 22 + Math.sqrt(index + 1) * 10
            const angle = centre.orbitAngle + 0.7 + index * STAR_GOLDEN_ANGLE
            const node = addNode(
              file,
              Math.cos(angle) * radius,
              Math.sin(angle) * radius,
              1.6 + Math.min(1.5, Math.log2(1 + file.bytes / 900)),
            )
            edges.push({ from: centre.path, to: node.path, tone: 'rollout' })
          }
        }
      }

      const coreRadius = nodes.length === 0 ? 0 : Math.max(...nodes.map(node => Math.hypot(node.x, node.y)))
      const outerRadius = Math.max(232, coreRadius + 70)
      const satellites = [
        { kind: 'skill', angle: -0.72 },
        { kind: 'note', angle: 2.32 },
        { kind: 'legacy', angle: -2.32 },
      ]
      for (const satellite of satellites) {
        const list = groups[satellite.kind]
        if (list.length === 0) continue
        const span = Math.min(2, 0.2 * Math.max(0, list.length - 1))
        let prior = null
        for (let index = 0; index < list.length; index += 1) {
          const angle = satellite.angle
            + (list.length === 1 ? 0 : (index / (list.length - 1) - 0.5) * span)
          const radius = outerRadius + (index % 2 === 0 ? 0 : 17)
          const base = satellite.kind === 'skill' ? 4.1 : satellite.kind === 'note' ? 3.8 : 5.4
          const node = addNode(
            list[index],
            Math.cos(angle) * radius,
            Math.sin(angle) * radius,
            base + Math.min(2, Math.log2(1 + list[index].bytes / 1200)),
          )
          if (prior !== null) edges.push({ from: prior.path, to: node.path, tone: satellite.kind })
          else if (summaryNode !== null) edges.push({ from: summaryNode.path, to: node.path, tone: satellite.kind })
          prior = node
        }
      }

      if (nodes.length > 0) {
        let minX = Infinity
        let maxX = -Infinity
        let minY = Infinity
        let maxY = -Infinity
        for (const node of nodes) {
          minX = Math.min(minX, node.x)
          maxX = Math.max(maxX, node.x)
          minY = Math.min(minY, node.y)
          maxY = Math.max(maxY, node.y)
        }
        const shiftX = (minX + maxX) / 2
        const shiftY = (minY + maxY) / 2
        for (const node of nodes) {
          node.x -= shiftX
          node.y -= shiftY
        }
      }

      const extent = Math.max(
        215,
        ...nodes.map(node => Math.hypot(node.x, node.y) + node.radius + 16),
      )
      return {
        nodes,
        edges,
        byPath,
        extent,
        rings: handbookNodes.map(node => node.orbitRadius),
        summary: summaryNode === null ? null : byPath.get(summaryNode.path),
      }
    }

    function starFitView(layout, width, height) {
      const extent = Math.max(1, layout.extent)
      const scale = Math.max(0.05, Math.min(1.15, Math.min((width - 28) / (extent * 2), (height - 28) / (extent * 2))))
      return { scale, x: 0, y: 0 }
    }

    function starZoomedView(view, width, height, pointX, pointY, factor) {
      const scale = Math.max(0.12, Math.min(4.2, view.scale * factor))
      const worldX = (pointX - width / 2 - view.x) / view.scale
      const worldY = (pointY - height / 2 - view.y) / view.scale
      return {
        scale,
        x: pointX - width / 2 - worldX * scale,
        y: pointY - height / 2 - worldY * scale,
      }
    }

    const STAR_GLOW_CACHE = new Map()

    function starGlowSprite(color) {
      const cached = STAR_GLOW_CACHE.get(color)
      if (cached !== undefined) return cached
      const sprite = document.createElement('canvas')
      sprite.width = 96
      sprite.height = 96
      const paint = sprite.getContext('2d')
      const gradient = paint.createRadialGradient(48, 48, 0, 48, 48, 48)
      gradient.addColorStop(0, starRgba(color, 0.8))
      gradient.addColorStop(0.15, starRgba(color, 0.44))
      gradient.addColorStop(0.38, starRgba(color, 0.13))
      gradient.addColorStop(1, starRgba(color, 0))
      paint.fillStyle = gradient
      paint.fillRect(0, 0, 96, 96)
      STAR_GLOW_CACHE.set(color, sprite)
      return sprite
    }

    function fitCanvasText(ctx, text, maxWidth) {
      if (ctx.measureText(text).width <= maxWidth) return text
      let value = text
      while (value.length > 1 && ctx.measureText(`${value}…`).width > maxWidth) value = value.slice(0, -1)
      return `${value}…`
    }

    function paintStarMap(canvas, layout, view, options) {
      const { t, width, height, now, hoverPath, selectedPath, hiddenKinds, searchActive, searchPaths } = options
      if (width <= 0 || height <= 0) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const pixelWidth = Math.max(1, Math.round(width * dpr))
      const pixelHeight = Math.max(1, Math.round(height * dpr))
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth
        canvas.height = pixelHeight
      }
      const ctx = canvas.getContext('2d')
      if (ctx === null) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      const centerX = width / 2
      const centerY = height / 2
      const hidden = new Set(hiddenKinds)
      const matched = searchActive ? new Set(searchPaths) : null
      const focus = selectedPath !== '' ? selectedPath : hoverPath
      const visibleNodes = layout.nodes.filter(node => !hidden.has(node.kind))
      const projectX = node => centerX + view.x + node.x * view.scale
      const projectY = node => centerY + view.y + node.y * view.scale

      ctx.save()
      ctx.fillStyle = '#dce8ff'
      for (const dust of STAR_DUST) {
        ctx.globalAlpha = dust.alpha * (0.76 + 0.24 * Math.sin(now * 0.0006 + dust.phase)) * (searchActive ? 0.68 : 1)
        ctx.beginPath()
        ctx.arc(dust.x * width, dust.y * height, dust.size, 0, 6.283)
        ctx.fill()
      }
      ctx.restore()

      ctx.save()
      const letterSize = Math.round(Math.min(width, height) * 0.75)
      ctx.font = `italic 600 ${letterSize}px Georgia, "Times New Roman", serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = 'rgba(241,224,177,.024)'
      ctx.fillText('A', centerX + view.x, centerY + view.y)
      ctx.restore()

      const origin = layout.summary === null ? { x: 0, y: 0 } : layout.summary
      const originX = projectX(origin)
      const originY = projectY(origin)
      if (layout.rings.length > 0) {
        ctx.save()
        ctx.translate(originX, originY)
        ctx.lineWidth = 1
        for (const radius of layout.rings) {
          ctx.strokeStyle = 'rgba(239,216,157,.075)'
          ctx.setLineDash([2, 8])
          ctx.beginPath()
          ctx.arc(0, 0, radius * view.scale, 0, 6.283)
          ctx.stroke()
        }
        ctx.setLineDash([])
        const outer = layout.extent * view.scale - 5
        if (outer > 50) {
          for (let index = 0; index < 72; index += 1) {
            const angle = index * Math.PI / 36
            const major = index % 6 === 0
            const inner = outer - (major ? 7 : 3)
            ctx.strokeStyle = major ? 'rgba(239,216,157,.16)' : 'rgba(239,216,157,.07)'
            ctx.beginPath()
            ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner)
            ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer)
            ctx.stroke()
          }
        }
        ctx.restore()
      }

      for (const edge of layout.edges) {
        const from = layout.byPath.get(edge.from)
        const to = layout.byPath.get(edge.to)
        if (from === undefined || to === undefined) continue
        if (hidden.has(from.kind) || hidden.has(to.kind)) continue
        const active = focus !== '' && (edge.from === focus || edge.to === focus)
        let alpha = edge.tone === 'spine' ? 0.36 : edge.tone === 'rollout' ? 0.1 : 0.16
        if (active) alpha = 0.82
        if (matched !== null) {
          const inLight = matched.has(edge.from) && matched.has(edge.to)
          alpha *= inLight ? 1.35 : 0.14
        }
        ctx.strokeStyle = starRgba(
          edge.tone === 'spine' ? '#f3d28c' : (STAR_KIND_COLORS[edge.tone] ?? '#eec36e'),
          Math.min(1, alpha),
        )
        ctx.lineWidth = active ? 1.45 : edge.tone === 'spine' ? 1.05 : 0.7
        ctx.beginPath()
        ctx.moveTo(projectX(from), projectY(from))
        ctx.lineTo(projectX(to), projectY(to))
        ctx.stroke()
      }

      if (!searchActive) {
        let index = 0
        for (const edge of layout.edges) {
          if (edge.tone !== 'spine') continue
          const from = layout.byPath.get(edge.from)
          const to = layout.byPath.get(edge.to)
          if (from === undefined || to === undefined || hidden.has(from.kind) || hidden.has(to.kind)) continue
          const progress = (now * 0.000045 + index * 0.23) % 1
          const x = projectX(from) + (projectX(to) - projectX(from)) * progress
          const y = projectY(from) + (projectY(to) - projectY(from)) * progress
          ctx.save()
          ctx.globalCompositeOperation = 'lighter'
          ctx.globalAlpha = 0.78
          ctx.drawImage(starGlowSprite('#f7dfa1'), x - 7, y - 7, 14, 14)
          ctx.beginPath()
          ctx.arc(x, y, 1.4, 0, 6.283)
          ctx.fillStyle = '#fbe9b8'
          ctx.fill()
          ctx.restore()
          index += 1
        }
      }

      const sorted = visibleNodes.slice().sort((left, right) => (
        (STAR_KIND_DRAW_ORDER[left.kind] ?? 0) - (STAR_KIND_DRAW_ORDER[right.kind] ?? 0)
        || String(left.path).localeCompare(String(right.path))
      ))

      const nodeAlpha = node => {
        if (matched === null) return node.kind === 'rollout' && node.path !== focus ? 0.82 : 1
        return matched.has(node.path) ? 1 : 0.14
      }
      const nodeRadius = node => Math.max(
        node.kind === 'rollout' ? 1.15 : node.kind === 'summary' ? 5.4 : 2.5,
        node.radius * view.scale,
      )

      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      for (const node of sorted) {
        const x = projectX(node)
        const y = projectY(node)
        const radius = nodeRadius(node)
        const twinkle = 0.86 + 0.14 * Math.sin(now * 0.0009 + node.phase)
        const glowRadius = Math.max(12, radius * 6.2)
        ctx.globalAlpha = Math.min(1, nodeAlpha(node) * twinkle)
        ctx.drawImage(
          starGlowSprite(STAR_KIND_COLORS[node.kind] ?? '#f4e4b8'),
          x - glowRadius,
          y - glowRadius,
          glowRadius * 2,
          glowRadius * 2,
        )
      }
      ctx.restore()

      ctx.save()
      for (const node of sorted) {
        const x = projectX(node)
        const y = projectY(node)
        const radius = nodeRadius(node)
        const color = STAR_KIND_COLORS[node.kind] ?? '#f4e4b8'
        const twinkle = 0.86 + 0.14 * Math.sin(now * 0.0009 + node.phase)
        ctx.globalAlpha = Math.min(1, nodeAlpha(node) * twinkle)
        if (node.kind === 'summary' || node.kind === 'handbook' || node.kind === 'skill' || node.kind === 'note' || node.kind === 'legacy') {
          const ray = radius * (node.kind === 'summary' ? 2.8 : 2.15)
          ctx.strokeStyle = starRgba(color, 0.52)
          ctx.lineWidth = 0.7
          ctx.beginPath()
          ctx.moveTo(x - ray, y)
          ctx.lineTo(x + ray, y)
          ctx.moveTo(x, y - ray)
          ctx.lineTo(x, y + ray)
          ctx.stroke()
        }
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(x, y, radius, 0, 6.283)
        ctx.fill()
        if (matched !== null && matched.has(node.path)) {
          ctx.strokeStyle = 'rgba(249,235,198,.48)'
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.arc(x, y, radius + 5, 0, 6.283)
          ctx.stroke()
        }
      }
      ctx.restore()

      for (const path of [hoverPath, selectedPath]) {
        if (path === '') continue
        const node = layout.byPath.get(path)
        if (node === undefined || hidden.has(node.kind)) continue
        const x = projectX(node)
        const y = projectY(node)
        const radius = nodeRadius(node)
        ctx.save()
        ctx.strokeStyle = starRgba(STAR_KIND_COLORS[node.kind] ?? '#f4e4b8', path === selectedPath ? 0.95 : 0.62)
        ctx.lineWidth = path === selectedPath ? 1.35 : 1
        ctx.beginPath()
        ctx.arc(x, y, radius + (path === selectedPath ? 7 : 5), 0, 6.283)
        ctx.stroke()
        if (path === selectedPath) {
          ctx.setLineDash([1, 4])
          ctx.strokeStyle = 'rgba(249,233,197,.36)'
          ctx.beginPath()
          ctx.arc(x, y, radius + 11, 0, 6.283)
          ctx.stroke()
        }
        ctx.restore()
      }

      const labelBoxes = []
      const drawnLabels = new Set()
      const maxLabelWidth = Math.min(225, Math.max(92, width * 0.27))
      const overlaps = (left, right) => left.x < right.x + right.w
        && left.x + left.w > right.x
        && left.y < right.y + right.h
        && left.y + left.h > right.y
      const addLabel = (node, force) => {
        if (drawnLabels.has(node.path)) return
        if (searchActive && matched !== null && !matched.has(node.path) && !force) return
        const x = projectX(node)
        const y = projectY(node)
        const radius = nodeRadius(node)
        const title = starNodeTitle(node, t)
        if (title === '') return
        if (node.kind === 'summary') {
          ctx.save()
          ctx.font = '600 12px Georgia, "Noto Serif SC", "Songti SC", serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.shadowColor = 'rgba(2,7,14,.95)'
          ctx.shadowBlur = 5
          ctx.fillStyle = 'rgba(249,237,208,.92)'
          ctx.fillText(title, x, y + radius + 17)
          ctx.restore()
          drawnLabels.add(node.path)
          return
        }
        const hasDate = node.kind === 'handbook'
        ctx.font = node.kind === 'handbook'
          ? '500 12px "Microsoft YaHei", "PingFang SC", system-ui, sans-serif'
          : '11px "Microsoft YaHei", "PingFang SC", system-ui, sans-serif'
        const label = fitCanvasText(ctx, title, maxLabelWidth)
        const textWidth = ctx.measureText(label).width
        const initialRight = node.x < 0
        let side = initialRight ? 'right' : 'left'
        let anchorX = x + (side === 'right' ? -(radius + 10) : radius + 10)
        let boxX = side === 'right' ? anchorX - textWidth : anchorX
        if (boxX < 8 || boxX + textWidth > width - 8) {
          side = side === 'right' ? 'left' : 'right'
          anchorX = x + (side === 'right' ? -(radius + 10) : radius + 10)
          boxX = side === 'right' ? anchorX - textWidth : anchorX
        }
        const boxHeight = hasDate ? 28 : 16
        const boxY = y - (hasDate ? 15 : 8)
        const box = { x: boxX, y: boxY, w: textWidth, h: boxHeight }
        if (!force && labelBoxes.some(existing => overlaps(existing, box))) return
        labelBoxes.push(box)
        drawnLabels.add(node.path)
        ctx.save()
        ctx.textAlign = side === 'right' ? 'right' : 'left'
        ctx.textBaseline = 'middle'
        ctx.shadowColor = 'rgba(2,7,14,.95)'
        ctx.shadowBlur = 5
        ctx.fillStyle = node.kind === 'handbook'
          ? 'rgba(244,229,197,.92)'
          : node.kind === 'skill'
            ? 'rgba(200,236,223,.92)'
            : node.kind === 'note'
              ? 'rgba(239,197,213,.92)'
              : 'rgba(211,222,238,.86)'
        ctx.fillText(label, anchorX, y - (hasDate ? 6 : 0))
        if (hasDate) {
          ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
          ctx.fillStyle = 'rgba(209,179,121,.64)'
          ctx.fillText(starDate(node.updatedAt), anchorX, y + 10)
        }
        ctx.restore()
      }

      const candidates = visibleNodes
        .filter(node => node.kind !== 'rollout' || (matched !== null && matched.has(node.path)))
        .slice()
        .sort((left, right) => {
          const priority = node => (
            node.kind === 'summary' ? 3 : node.kind === 'handbook' ? 2 : 1
          )
          return priority(right) - priority(left)
        })
      for (const node of candidates) addLabel(node, false)
      for (const path of [hoverPath, selectedPath]) {
        if (path === '') continue
        const node = layout.byPath.get(path)
        if (node !== undefined && !hidden.has(node.kind)) addLabel(node, true)
      }
    }

    function openMemorySettings(ctx) {
      const entries = ctx.slots.entriesOfSlot('sidebar.settings')
      for (const entry of entries) {
        const store = entry.store
        if (store === undefined || typeof store.create !== 'function') continue
        const instance = store.create()
        if (typeof instance?.actions?.openSection === 'function') {
          instance.actions.openSection(SETTINGS_SECTION_ID)
          return true
        }
      }
      return false
    }

    function StarMapGlyph({ size = 18, active = false }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        focusable: 'false',
      },
      h('path', {
        d: 'M12 2.8c.8 4.9 3.4 7.4 8.2 8.2-4.8.8-7.4 3.4-8.2 8.2-.8-4.8-3.4-7.4-8.2-8.2C8.6 10.2 11.2 7.7 12 2.8Z',
        fill: active ? 'currentColor' : 'none',
        stroke: 'currentColor',
        strokeWidth: active ? 1.2 : 1.45,
        strokeLinejoin: 'round',
      }),
      h('circle', { cx: 19.3, cy: 18.3, r: 1.3, fill: 'currentColor' }),
      h('circle', { cx: 5.1, cy: 17.2, r: 0.85, fill: 'currentColor' }))
    }

    function SettingsGearGlyph({ size = 15 }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        focusable: 'false',
      },
      h('circle', { cx: 12, cy: 12, r: 3.1, stroke: 'currentColor', strokeWidth: 1.5 }),
      h('path', {
        d: 'M12 2.7v2M12 19.3v2M2.7 12h2M19.3 12h2M5.4 5.4l1.4 1.4M17.2 17.2l1.4 1.4M18.6 5.4l-1.4 1.4M6.8 17.2l-1.4 1.4',
        stroke: 'currentColor',
        strokeWidth: 1.5,
        strokeLinecap: 'round',
      }))
    }

    function SearchGlyph({ size = 15 }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        focusable: 'false',
      },
      h('circle', { cx: 10.7, cy: 10.7, r: 6.2, stroke: 'currentColor', strokeWidth: 1.6 }),
      h('path', { d: 'm15.4 15.4 5 5', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }))
    }

    function StarMapPanel({ t, openSettings }) {
      const [reloadToken, setReloadToken] = React.useState(0)
      const [phase, setPhase] = React.useState('loading')
      const [loadError, setLoadError] = React.useState('')
      const [catalog, setCatalog] = React.useState({ projects: [], globalRoot: '' })
      const [scope, setScope] = React.useState(null)
      const [atlas, setAtlas] = React.useState(null)
      const [query, setQuery] = React.useState('')
      const [search, setSearch] = React.useState({
        query: '', paths: [], hits: {}, truncated: false, loading: false, error: '',
      })
      const [hiddenKinds, setHiddenKinds] = React.useState([])
      const [selectedPath, setSelectedPath] = React.useState('')
      const [hoverPath, setHoverPath] = React.useState('')
      const [view, setView] = React.useState({ scale: 1, x: 0, y: 0 })
      const [size, setSize] = React.useState({ width: 0, height: 0 })
      const [dragging, setDragging] = React.useState(false)
      const [full, setFull] = React.useState({ path: '', phase: 'idle', content: '', error: '' })
      const canvasRef = React.useRef(null)
      const dragRef = React.useRef(null)
      const searchSeq = React.useRef(0)

      React.useEffect(() => {
        let cancelled = false
        setPhase('loading')
        setLoadError('')
        ;(async () => {
          try {
            const data = await requestMemory({ action: 'catalog' })
            if (cancelled) return
            setCatalog(data)
            setScope(current => {
              if (current === 'global') return current
              if (current !== null && (data.projects ?? []).some(project => project.path === current)) return current
              return data.projects?.[0]?.path ?? 'global'
            })
          } catch (error) {
            if (cancelled) return
            setLoadError(errorMessage(t, error))
            setPhase('error')
          }
        })()
        return () => { cancelled = true }
      }, [reloadToken])

      React.useEffect(() => {
        if (scope === null) return
        let cancelled = false
        setPhase('loading')
        setLoadError('')
        setAtlas(null)
        setSelectedPath('')
        ;(async () => {
          try {
            const data = await requestMemory({ action: 'atlas', scope })
            if (cancelled) return
            setAtlas(data)
            setPhase('ready')
          } catch (error) {
            if (cancelled) return
            setLoadError(errorMessage(t, error))
            setPhase('error')
          }
        })()
        return () => { cancelled = true }
      }, [scope, reloadToken])

      React.useEffect(() => {
        const canvas = canvasRef.current
        if (canvas === null) return
        const measure = () => {
          setSize(previous => {
            const width = canvas.clientWidth
            const height = canvas.clientHeight
            return previous.width === width && previous.height === height ? previous : { width, height }
          })
        }
        measure()
        const observer = new ResizeObserver(measure)
        observer.observe(canvas)
        return () => observer.disconnect()
      }, [])

      const layout = React.useMemo(
        () => (atlas === null ? null : buildStarLayout(atlas.files ?? [])),
        [atlas],
      )
      const hiddenSet = React.useMemo(() => new Set(hiddenKinds), [hiddenKinds])
      const visibleNodes = React.useMemo(
        () => (layout === null ? [] : layout.nodes.filter(node => !hiddenSet.has(node.kind))),
        [layout, hiddenSet],
      )
      const trimmedQuery = query.trim()
      const searchActive = trimmedQuery !== '' && search.query === trimmedQuery && !search.loading
      const selected = layout === null ? null : (layout.byPath.get(selectedPath) ?? null)

      React.useEffect(() => {
        if (layout === null || size.width === 0 || size.height === 0) return
        setView(starFitView(layout, size.width, size.height))
      }, [layout, size.width, size.height])

      React.useEffect(() => {
        const value = query.trim()
        const requestId = ++searchSeq.current
        if (value === '' || scope === null || phase !== 'ready') {
          setSearch({ query: '', paths: [], hits: {}, truncated: false, loading: false, error: '' })
          return
        }
        setSearch({ query: value, paths: [], hits: {}, truncated: false, loading: true, error: '' })
        const timer = window.setTimeout(async () => {
          try {
            const result = await requestMemory({ action: 'search', scope, query: value, limit: 50 })
            if (requestId !== searchSeq.current) return
            const hits = {}
            for (const match of result.matches ?? []) {
              if (hits[match.path] === undefined) hits[match.path] = match
            }
            setSearch({
              query: value,
              paths: Object.keys(hits),
              hits,
              truncated: result.truncated === true,
              loading: false,
              error: '',
            })
          } catch (error) {
            if (requestId !== searchSeq.current) return
            setSearch({
              query: value,
              paths: [],
              hits: {},
              truncated: false,
              loading: false,
              error: errorMessage(t, error),
            })
          }
        }, 220)
        return () => window.clearTimeout(timer)
      }, [query, scope, phase])

      React.useEffect(() => {
        setFull({ path: '', phase: 'idle', content: '', error: '' })
      }, [selectedPath, scope])

      React.useEffect(() => {
        if (layout === null) return
        const canvas = canvasRef.current
        if (canvas === null) return
        const paint = currentNow => paintStarMap(canvas, layout, view, {
          t,
          width: size.width,
          height: size.height,
          now: currentNow,
          hoverPath,
          selectedPath,
          hiddenKinds,
          searchActive,
          searchPaths: search.paths,
        })
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
          paint(performance.now())
          return
        }
        let frame = 0
        let last = 0
        const tick = currentNow => {
          if (currentNow - last >= 40) {
            paint(currentNow)
            last = currentNow
          }
          frame = window.requestAnimationFrame(tick)
        }
        frame = window.requestAnimationFrame(tick)
        return () => window.cancelAnimationFrame(frame)
      }, [
        layout, view, size.width, size.height, hoverPath, selectedPath, hiddenKinds,
        searchActive, search.paths, t,
      ])

      React.useEffect(() => {
        const canvas = canvasRef.current
        if (canvas === null || layout === null || phase !== 'ready') return
        const onWheel = event => {
          event.preventDefault()
          const rect = canvas.getBoundingClientRect()
          const factor = Math.exp(-event.deltaY * (event.deltaMode === 1 ? 0.05 : 0.00125))
          setHoverPath('')
          setView(current => starZoomedView(
            current,
            size.width,
            size.height,
            event.clientX - rect.left,
            event.clientY - rect.top,
            factor,
          ))
        }
        canvas.addEventListener('wheel', onWheel, { passive: false })
        return () => canvas.removeEventListener('wheel', onWheel)
      }, [phase, layout, size.width, size.height])

      function hitStar(clientX, clientY) {
        const canvas = canvasRef.current
        if (canvas === null || layout === null) return null
        const rect = canvas.getBoundingClientRect()
        const x = clientX - rect.left
        const y = clientY - rect.top
        let best = null
        let bestDistance = Infinity
        for (const node of visibleNodes) {
          const nodeX = size.width / 2 + view.x + node.x * view.scale
          const nodeY = size.height / 2 + view.y + node.y * view.scale
          const radius = Math.max(
            node.kind === 'rollout' ? 1.15 : node.kind === 'summary' ? 5.4 : 2.5,
            node.radius * view.scale,
          )
          const distance = Math.hypot(x - nodeX, y - nodeY)
          if (distance <= Math.max(12, radius + 7) && distance < bestDistance) {
            best = node
            bestDistance = distance
          }
        }
        return best
      }

      function onPointerDown(event) {
        if (phase !== 'ready' || layout === null || event.button !== 0) return
        event.currentTarget.setPointerCapture?.(event.pointerId)
        dragRef.current = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          origin: { ...view },
          moved: false,
        }
        setDragging(true)
        setHoverPath('')
      }

      function onPointerMove(event) {
        const drag = dragRef.current
        if (drag !== null && drag.pointerId === event.pointerId) {
          const dx = event.clientX - drag.startX
          const dy = event.clientY - drag.startY
          if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true
          if (drag.moved) {
            setView({ scale: drag.origin.scale, x: drag.origin.x + dx, y: drag.origin.y + dy })
          }
          return
        }
        if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
          const hit = hitStar(event.clientX, event.clientY)
          const nextPath = hit === null ? '' : hit.path
          if (nextPath !== hoverPath) setHoverPath(nextPath)
        }
      }

      function onPointerUp(event) {
        const drag = dragRef.current
        if (drag === null) return
        dragRef.current = null
        setDragging(false)
        if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId)
        }
        if (!drag.moved) {
          const hit = hitStar(event.clientX, event.clientY)
          setSelectedPath(hit === null ? '' : hit.path)
        }
      }

      function onPointerCancel() {
        dragRef.current = null
        setDragging(false)
      }

      function onPointerLeave() {
        if (dragRef.current === null) setHoverPath('')
      }

      function zoomAtCenter(factor) {
        if (size.width === 0 || size.height === 0) return
        setView(current => starZoomedView(current, size.width, size.height, size.width / 2, size.height / 2, factor))
      }

      function onKeyDown(event) {
        if (event.key === 'Escape') {
          if (selectedPath !== '') setSelectedPath('')
          return
        }
        if (event.key === '+' || event.key === '=') {
          event.preventDefault()
          zoomAtCenter(1.25)
          return
        }
        if (event.key === '-' || event.key === '_') {
          event.preventDefault()
          zoomAtCenter(0.8)
          return
        }
        if (event.key === '0' && layout !== null) {
          event.preventDefault()
          setView(starFitView(layout, size.width, size.height))
          return
        }
        const pan = { ArrowLeft: [34, 0], ArrowRight: [-34, 0], ArrowUp: [0, 34], ArrowDown: [0, -34] }[event.key]
        if (pan !== undefined) {
          event.preventDefault()
          setView(current => ({ ...current, x: current.x + pan[0], y: current.y + pan[1] }))
        }
      }

      async function readSelectedFull() {
        if (selected === null) return
        const path = selected.path
        setFull({ path, phase: 'loading', content: '', error: '' })
        try {
          const result = await requestMemory({ action: 'read', scope, path })
          setFull(previous => previous.path === path ? {
            path, phase: 'ready', content: result.file.content, error: '',
          } : previous)
        } catch (error) {
          setFull(previous => previous.path === path ? {
            path, phase: 'error', content: '', error: errorMessage(t, error),
          } : previous)
        }
      }

      function chooseScope(nextScope) {
        if (nextScope === scope) return
        setAtlas(null)
        setSelectedPath('')
        setScope(nextScope)
      }

      function toggleKind(kind) {
        setHiddenKinds(current => (
          current.includes(kind) ? current.filter(value => value !== kind) : [...current, kind]
        ))
      }

      function renderDetail() {
        if (selected === null) return null
        const hit = search.hits[selected.path]
        const shown = full.path === selected.path ? full : { path: '', phase: 'idle', content: '', error: '' }
        const color = STAR_KIND_COLORS[selected.kind] ?? '#f4e4b8'
        return h('aside', { className: 'dshsm-detail', 'aria-label': t('starDetailLabel') },
          h('div', { className: 'dshsm-detailhead' },
            h('div', { className: 'dshsm-detailtext' },
              h('div', { className: 'dshsm-detailkind' },
                h('span', { className: 'dshsm-detaildot', style: { color } }),
                t(STAR_KIND_LABEL_KEYS[selected.kind] ?? 'kindSummary')),
              h('h2', { className: 'dshsm-detailtitle' }, starNodeTitle(selected, t)),
              h('p', { className: 'dshsm-path' }, selected.path)),
            h('button', {
              type: 'button',
              className: 'dshsm-detailclose',
              'aria-label': t('starClose'),
              onClick: () => setSelectedPath(''),
            }, '×')),
          h('div', { className: 'dshsm-detailbody' },
            hit === undefined
              ? null
              : h('div', { className: 'dshsm-hit' }, `${tf(t, 'starMatchLine', { line: hit.line })} · ${hit.text}`),
            h('p', { className: 'dshsm-excerpt' }, selected.excerpt === '' ? t('starNoText') : selected.excerpt),
            shown.phase === 'loading' ? h('p', { className: 'dshsm-detailnote' }, t('starReading')) : null,
            shown.phase === 'error'
              ? h('p', { className: 'dshsm-detailnote', role: 'alert' }, `${t('starReadFailed')} ${shown.error}`)
              : null,
            shown.phase === 'ready' ? h('pre', { className: 'dshsm-full' }, shown.content) : null,
            h('div', { className: 'dshsm-detailactions' },
              h('button', {
                type: 'button',
                className: 'dshsm-linkbtn',
                disabled: shown.phase === 'loading',
                onClick: () => {
                  if (shown.phase === 'ready') setFull({ path: '', phase: 'idle', content: '', error: '' })
                  else void readSelectedFull()
                },
              }, shown.phase === 'ready' ? t('starHideFull') : t('starReadFull')),
              h('button', {
                type: 'button',
                className: 'dshsm-linkbtn',
                onClick: () => { if (typeof openSettings === 'function') openSettings() },
              }, t('starEditInSettings'))),
            h('p', { className: 'dshsm-updated' }, tf(t, 'starUpdated', { time: formatTime(selected.updatedAt) }))))
      }

      let searchNote = ''
      let searchNoteError = false
      if (trimmedQuery !== '') {
        if (search.loading) searchNote = t('starSearching')
        else if (search.error !== '') {
          searchNote = search.error
          searchNoteError = true
        } else if (search.query === trimmedQuery) {
          searchNote = search.paths.length === 1
            ? t('starMatchesOne')
            : tf(t, 'starMatches', { count: search.paths.length })
          if (search.paths.length === 0) {
            searchNote = tf(t, 'starNoMatches', { query: trimmedQuery })
          } else if (search.truncated) {
            searchNote += ` · ${tf(t, 'starSearchTruncated', { count: search.paths.length })}`
          }
        }
      }

      const kindOrder = ['summary', 'handbook', 'rollout', 'skill', 'note', 'legacy']
      const allHidden = phase === 'ready' && layout !== null && layout.nodes.length > 0 && visibleNodes.length === 0
      const projectTitleCounts = new Map()
      for (const project of catalog.projects ?? []) {
        const name = project.title || project.path
        projectTitleCounts.set(name, (projectTitleCounts.get(name) ?? 0) + 1)
      }
      return h(React.Fragment, null,
        h('style', null, STARMAP_STYLES),
        h('section', { className: 'dshsm-page' },
          h('header', { className: 'dshsm-head' },
            h('div', { className: 'dshsm-intro' },
              h('p', { className: 'dshsm-kicker' }, t('starKicker')),
              h('h1', { className: 'dshsm-title' }, t('starTitle')),
              h('p', { className: 'dshsm-sub' }, t('starSubtitle'))),
            h('div', { className: 'dshsm-tools' },
              h('label', { className: 'dshsm-sronly', htmlFor: 'dshsm-scope' }, t('starScope')),
              h('select', {
                id: 'dshsm-scope',
                className: 'dshsm-select',
                value: scope ?? 'global',
                'aria-label': t('starScope'),
                onChange: event => chooseScope(event.target.value),
              },
              h('option', { value: 'global' }, t('starScopeGlobal')),
              (catalog.projects ?? []).map(project => {
                const name = project.title || project.path
                const suffix = (projectTitleCounts.get(name) ?? 0) > 1 ? ` — ${project.path}` : ''
                return h('option', { key: project.path, value: project.path, title: project.path },
                  `${t('starScopeProject')} · ${name}${suffix}`)
              })),
              h('div', { className: 'dshsm-search' },
                h('span', { className: 'dshsm-searchicon' }, h(SearchGlyph, { size: 14 })),
                h('input', {
                  type: 'search',
                  className: 'dshsm-input',
                  value: query,
                  disabled: phase !== 'ready',
                  placeholder: t('starSearch'),
                  'aria-label': t('starSearch'),
                  onChange: event => setQuery(event.target.value),
                }),
                query === ''
                  ? null
                  : h('button', {
                    type: 'button',
                    className: 'dshsm-clear',
                    'aria-label': t('starSearchClear'),
                    title: t('starSearchClear'),
                    onClick: () => setQuery(''),
                  }, '×')),
              h('button', {
                type: 'button',
                className: 'dshsm-toolbtn',
                title: t('starSettingsHint'),
                onClick: () => { if (typeof openSettings === 'function') openSettings() },
              }, h(SettingsGearGlyph, { size: 14 }), t('starSettings')),
              h('button', {
                type: 'button',
                className: 'dshsm-iconbtn',
                title: t('starRefresh'),
                'aria-label': t('starRefresh'),
                disabled: phase === 'loading',
                onClick: () => setReloadToken(value => value + 1),
              }, h(ReloadIcon, { size: 15 })))),
          h('div', { className: 'dshsm-stage' },
            h('div', { className: 'dshsm-canvaswrap' },
              h('canvas', {
                ref: canvasRef,
                className: `dshsm-canvas${dragging ? ' is-dragging' : ''}${hoverPath !== '' ? ' is-pointing' : ''}`,
                tabIndex: 0,
                role: 'img',
                'aria-label': `${t('starTitle')} — ${t('starMapHint')}`,
                onPointerDown,
                onPointerMove,
                onPointerUp,
                onPointerCancel,
                onPointerLeave,
                onKeyDown,
              }),
              phase === 'loading'
                ? h('div', { className: 'dshsm-state' },
                  h('span', { className: 'dshsm-spinner' }),
                  h('p', null, t('starLoading')))
                : phase === 'error'
                  ? h('div', { className: 'dshsm-state' },
                    h('strong', null, t('starLoadFailed')),
                    h('p', null, loadError),
                    h('button', {
                      type: 'button',
                      className: 'dshsm-retry',
                      onClick: () => setReloadToken(value => value + 1),
                    }, t('starRetry')))
                  : atlas !== null && atlas.files.length === 0
                    ? h('div', { className: 'dshsm-state' },
                      h('strong', null, t('starEmptyTitle')),
                      h('p', null, t('starEmptyBody')))
                    : allHidden
                      ? h('div', { className: 'dshsm-state' }, h('p', null, t('starAllHidden')))
                      : null,
              phase === 'ready' && layout !== null
                ? h('div', { className: 'dshsm-zoomer' },
                  h('button', {
                    type: 'button', className: 'dshsm-zoom', title: t('starZoomOut'),
                    'aria-label': t('starZoomOut'), onClick: () => zoomAtCenter(0.8),
                  }, '−'),
                  h('button', {
                    type: 'button', className: 'dshsm-zoom', title: t('starFit'),
                    'aria-label': t('starFit'),
                    onClick: () => setView(starFitView(layout, size.width, size.height)),
                  }, '◎'),
                  h('button', {
                    type: 'button', className: 'dshsm-zoom', title: t('starZoomIn'),
                    'aria-label': t('starZoomIn'), onClick: () => zoomAtCenter(1.25),
                  }, '+'))
                : null),
            selected === null || phase !== 'ready' ? null : renderDetail()),
          h('footer', { className: 'dshsm-legend' },
            kindOrder.map(kind => {
              const hidden = hiddenSet.has(kind)
              const count = atlas?.counts?.[kind] ?? 0
              return h('button', {
                key: kind,
                type: 'button',
                className: `dshsm-legenditem${hidden ? ' is-off' : ''}`,
                'aria-pressed': !hidden,
                onClick: () => toggleKind(kind),
              },
              h('span', { className: 'dshsm-legenddot', style: { color: STAR_KIND_COLORS[kind] } }),
              `${t(STAR_KIND_LABEL_KEYS[kind])} ${count}`)
            }),
            searchNote === ''
              ? h('span', { className: 'dshsm-hint' }, t('starMapHint'))
              : h('span', {
                className: `dshsm-searchnote${searchNoteError ? ' is-error' : ''}`,
                role: 'status',
                'aria-live': 'polite',
              }, searchNote))))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en: EN, zh: ZH, 'zh-Hans': ZH, 'zh-CN': ZH }), 'dsh-alice-memory: dictionaries')
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: SETTINGS_SECTION_ID,
          order: 30,
          label: () => ctx.locale.bind(NS)('title'),
          inject: () => ({ t: ctx.locale.bind(NS) }),
        }, MemoryPanel))
        ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
          name: 'settings.section.icon',
          id: SETTINGS_SECTION_ID,
        }, MemoryIcon))
        ctx.effect(() => ctx.slots.inject('main', function* () {
          yield ctx.slots.register({
            name: 'main',
            key: STAR_PANEL_ID,
            inject: () => ({ t: ctx.locale.bind(NS), openSettings: () => openMemorySettings(ctx) }),
          }, StarMapPanel)
          yield ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
            name: 'sidebar.panellist',
            id: STAR_PANEL_ID,
            order: 30,
            label: () => ctx.locale.bind(NS)('starLabel'),
          }, StarMapGlyph))
          yield () => {
            const layout = typeof ctx.get === 'function' ? ctx.get('layout') : null
            if (layout?.panelInfo?.getSnapshot()?.activePanelId === STAR_PANEL_ID) layout.selectPanel(null)
          }
        }), 'dsh-alice-memory: star map panel')
      },
    }
  },
})

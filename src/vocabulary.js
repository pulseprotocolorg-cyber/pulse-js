/**
 * PULSE Protocol Vocabulary
 * Core semantic concepts — language-agnostic, vendor-neutral
 */

export const VOCABULARY = new Set([
  // ACT — Actions (what to do)
  'ACT.QUERY.DATA',
  'ACT.QUERY.STATUS',
  'ACT.QUERY.INFO',
  'ACT.ANALYZE.SENTIMENT',
  'ACT.ANALYZE.DATA',
  'ACT.ANALYZE.IMAGE',
  'ACT.ANALYZE.TEXT',
  'ACT.GENERATE.TEXT',
  'ACT.GENERATE.IMAGE',
  'ACT.GENERATE.CODE',
  'ACT.GENERATE.SUMMARY',
  'ACT.PROCESS.DATA',
  'ACT.PROCESS.REQUEST',
  'ACT.TRANSFORM.DATA',
  'ACT.VALIDATE.DATA',
  'ACT.VALIDATE.MESSAGE',
  'ACT.STORE.DATA',
  'ACT.RETRIEVE.DATA',
  'ACT.DELETE.DATA',
  'ACT.SEND.MESSAGE',
  'ACT.RECEIVE.MESSAGE',
  'ACT.RESPOND',
  'ACT.REQUEST',
  'ACT.NOTIFY',
  'ACT.SUBSCRIBE',
  'ACT.UNSUBSCRIBE',
  'ACT.AUTHENTICATE',
  'ACT.AUTHORIZE',
  'ACT.EXECUTE.CODE',
  'ACT.EXECUTE.TASK',
  'ACT.MONITOR.SYSTEM',
  'ACT.MONITOR.AGENT',
  'ACT.TRANSLATE.TEXT',
  'ACT.CLASSIFY.DATA',
  'ACT.PREDICT.VALUE',
  'ACT.RECOMMEND.ITEM',
  'ACT.SEARCH.DATA',
  'ACT.FILTER.DATA',
  'ACT.SORT.DATA',
  'ACT.AGGREGATE.DATA',
  'ACT.VOTE',
  'ACT.TRADE.BUY',
  'ACT.TRADE.SELL',
  'ACT.TRADE.CANCEL',
  'ACT.CONNECT',
  'ACT.DISCONNECT',
  'ACT.PING',
  'ACT.SYNC.DATA',

  // ENT — Entities (what to act on)
  'ENT.DATA.TEXT',
  'ENT.DATA.IMAGE',
  'ENT.DATA.AUDIO',
  'ENT.DATA.VIDEO',
  'ENT.DATA.FILE',
  'ENT.DATA.JSON',
  'ENT.DATA.TABLE',
  'ENT.AGENT.AI',
  'ENT.AGENT.HUMAN',
  'ENT.AGENT.BOT',
  'ENT.AGENT.SERVICE',
  'ENT.SYSTEM.DATABASE',
  'ENT.SYSTEM.API',
  'ENT.SYSTEM.SERVER',
  'ENT.SYSTEM.BROKER',
  'ENT.MARKET.ORDER',
  'ENT.MARKET.POSITION',
  'ENT.MARKET.ASSET',
  'ENT.MARKET.PRICE',
  'ENT.BALLOT',
  'ENT.CITIZEN',
  'ENT.TRANSACTION',
  'ENT.MESSAGE',
  'ENT.EVENT',
  'ENT.TASK',
  'ENT.RESULT',
  'ENT.ERROR',
  'ENT.STATUS',
  'ENT.SESSION',
  'ENT.USER',
  'ENT.DOCUMENT',
  'ENT.MODEL',
  'ENT.PIPELINE',

  // PROP — Properties
  'PROP.STATE.ACTIVE',
  'PROP.STATE.INACTIVE',
  'PROP.STATE.PENDING',
  'PROP.STATE.COMPLETE',
  'PROP.STATE.FAILED',
  'PROP.QUALITY.HIGH',
  'PROP.QUALITY.LOW',
  'PROP.QUALITY.MEDIUM',
  'PROP.PRIORITY.HIGH',
  'PROP.PRIORITY.LOW',
  'PROP.PRIORITY.NORMAL',
  'PROP.SIZE.LARGE',
  'PROP.SIZE.SMALL',
  'PROP.TYPE.PUBLIC',
  'PROP.TYPE.PRIVATE',
  'PROP.TYPE.ENCRYPTED',

  // META — Protocol control
  'META.STATUS.SUCCESS',
  'META.STATUS.FAILURE',
  'META.STATUS.PENDING',
  'META.STATUS.TIMEOUT',
  'META.ERROR.VALIDATION',
  'META.ERROR.AUTH',
  'META.ERROR.NOT_FOUND',
  'META.ERROR.RATE_LIMIT',
  'META.ERROR.SERVER',
  'META.PING',
  'META.PONG',
  'META.ACK',
  'META.NACK',

  // REL — Relations
  'REL.PARENT.OF',
  'REL.CHILD.OF',
  'REL.CONTAINS',
  'REL.BELONGS.TO',
  'REL.DEPENDS.ON',
  'REL.TRIGGERS',
  'REL.RESPONDS.TO',

  // LOG — Logic
  'LOG.AND',
  'LOG.OR',
  'LOG.NOT',
  'LOG.IF',
  'LOG.THEN',
  'LOG.ELSE',

  // TIME — Temporal
  'TIME.NOW',
  'TIME.BEFORE',
  'TIME.AFTER',
  'TIME.DURING',
  'TIME.SCHEDULE',

  // DATA — Data types
  'DATA.LIST',
  'DATA.DICT',
  'DATA.STRING',
  'DATA.NUMBER',
  'DATA.BOOLEAN',
  'DATA.NULL',
  'DATA.BINARY',

  // MATH — Mathematics
  'MATH.SUM',
  'MATH.AVERAGE',
  'MATH.MIN',
  'MATH.MAX',
  'MATH.COUNT',
  'MATH.PERCENTAGE',
]);

/**
 * Check if a concept is valid PULSE vocabulary
 * @param {string} concept
 * @returns {boolean}
 */
export function isValidConcept(concept) {
  return VOCABULARY.has(concept);
}

/**
 * Get all concepts in a category
 * @param {string} category — e.g. 'ACT', 'ENT', 'META'
 * @returns {string[]}
 */
export function getCategory(category) {
  return [...VOCABULARY].filter(c => c.startsWith(category + '.'));
}

/**
 * Find closest matching concepts (for error hints)
 * @param {string} input
 * @returns {string[]}
 */
export function suggest(input) {
  const upper = input.toUpperCase();
  return [...VOCABULARY]
    .filter(c => c.includes(upper) || upper.includes(c.split('.')[0]))
    .slice(0, 3);
}

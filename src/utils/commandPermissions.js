'use strict';

// Catégories considérées comme « administratives » : adminRoles y donne accès sans
// permission Discord native. Les commandes purement utilitaires / d'information sont
// exclues (pas de privilèges supplémentaires hors des commandes prévues).
const ADMIN_CATEGORIES = new Set([
    'automod', 'backup', 'config', 'custom', 'gestion', 'logs',
    'moderation', 'moderation_config', 'tempvoc', 'tickets',
    'giveaway', 'owners',
]);

// modRoles ne couvre que les commandes de modération « simples » (jamais un doublon des
// permissions Discord natives : un rôle mod donne accès sans la permission native).
const MODERATION_PERMISSIONS = new Set([
    'ManageMessages',
    'KickMembers',
    'BanMembers',
    'ModerateMembers',
    'MuteMembers',
    'MoveMembers',
]);

function isDangerousPrivilegedCommand(command) {
    return !!(command.ownerOnly || command.serverOwnerOnly);
}

// adminRoles couvre toute commande d'administration prévue, à l'exception des commandes
// purement utilitaires sans permission (info publique) et des commandes réservées.
function isAdminRoleCommand(command) {
    if (isDangerousPrivilegedCommand(command)) return false;
    if (ADMIN_CATEGORIES.has(command.category)) return true;
    return Array.isArray(command.permissions) && command.permissions.length > 0;
}

function isModerationRoleCommand(command) {
    if (isDangerousPrivilegedCommand(command)) return false;
    if (command.category !== 'moderation') return false;
    const perms = command.permissions || [];
    return perms.length > 0 && perms.every(permission => MODERATION_PERMISSIONS.has(permission));
}

// Paliers (+setperm <1-9|gs|gp|ga> <@rôle>) : chaque niveau ajoute des permissions Discord à celles
// des niveaux d'avant ; le rôle peut alors lancer les commandes qui ne demandent que celles-là.
const LEVEL_PERMISSIONS = [
    ['ManageMessages'],
    ['ModerateMembers', 'MuteMembers', 'DeafenMembers', 'MoveMembers', 'ManageNicknames'],
    ['KickMembers'],
    ['BanMembers'],
    ['ManageRoles'],
    ['ManageChannels', 'ManageThreads'],
    ['ManageEmojisAndStickers', 'ManageGuildExpressions', 'ManageEvents', 'ViewAuditLog', 'MentionEveryone'],
    ['ManageGuild', 'ManageWebhooks'],
    ['Administrator'],
];
const LEVEL_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'gs', 'gp', 'ga'];
const LEVEL_LABELS = { gs: 'Gestion du serveur', gp: 'Gestion des permissions', ga: 'Gestion de l\'antiraid' };

function levelAllows(level, command) {
    if (isDangerousPrivilegedCommand(command) || !command.permissions?.length) return false;
    if (level === 'ga') return command.category === 'automod';
    const allowed = new Set(level === 'gs' ? ['ManageGuild', 'ManageChannels', 'ManageMessages']
        : level === 'gp' ? ['ManageRoles'] : LEVEL_PERMISSIONS.slice(0, Number(level)).flat());
    return command.permissions.every(permission => allowed.has(permission));
}

function hasLevelPermission(settings, member, command) {
    const levels = settings?.config?.permLevels || {};
    return LEVEL_KEYS.some(level => levels[level]?.some(roleId => member.roles.cache.has(roleId)) && levelAllows(level, command));
}

function hasCustomCommandPermission(settings, member, command) {
    // Défense en profondeur : aucun mécanisme custom ne contourne les commandes
    // réservées aux owners / propriétaires du serveur (déjà filtrées en amont).
    if (isDangerousPrivilegedCommand(command)) return false;

    const targetIds = new Set([member.id, ...member.roles.cache.keys()]);
    const permissions = settings?.permissions || {};
    const keys = [
        command.name,
        ...(command.aliases || []),
        ...(command.permissions || []),
    ].map(key => String(key).toLowerCase());

    const hasConfiguredOverride = keys.some(key =>
        (permissions[key] || []).some(id => targetIds.has(id))
    );
    if (hasConfiguredOverride || hasLevelPermission(settings, member, command)) return true;

    const hasAdminRole = (settings?.adminRoles || []).some(roleId => member.roles.cache.has(roleId));
    const hasModRole = (settings?.modRoles || []).some(roleId => member.roles.cache.has(roleId));

    if (hasAdminRole && isAdminRoleCommand(command)) return true;
    if (hasModRole && isModerationRoleCommand(command)) return true;
    return false;
}

module.exports = {
    LEVEL_KEYS,
    LEVEL_LABELS,
    levelAllows,
    ADMIN_CATEGORIES,
    MODERATION_PERMISSIONS,
    isAdminRoleCommand,
    isModerationRoleCommand,
    isDangerousPrivilegedCommand,
    hasCustomCommandPermission,
};

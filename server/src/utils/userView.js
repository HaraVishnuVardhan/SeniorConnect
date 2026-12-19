export const publicUser = (user, { self = false } = {}) => {
  const source = user?.toObject ? user.toObject() : user;
  if (!source) return null;
  const { _id, name, department, batchYear, profile = {}, createdAt, role } = source;
  return {
    id: _id?.toString?.() || _id,
    name,
    department,
    batchYear,
    ...(self ? { role, rollNumber: source.rollNumber, email: source.email || '', contactPreferences: source.contactPreferences } : {}),
    profile: {
      bio: profile.bio || '',
      skills: profile.skills || [],
      interests: profile.interests || [],
      avatarUrl: profile.avatarUrl || '',
      linkedin: profile.linkedin || '',
      github: profile.github || '',
      availableToHelp: profile.availableToHelp !== false,
      ...(self ? { directoryVisible: profile.directoryVisible !== false } : {}),
    },
    joinedAt: createdAt,
  };
};

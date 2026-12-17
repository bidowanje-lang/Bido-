
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StatusBar
} from "react-native";

const COLORS = {
  bg: "#0B0D12",
  card: "#171A23",
  text: "#FFFFFF",
  muted: "#9298A8",
  accent: "#7657FF",
  line: "#252936"
};

const tabs = [
  { id: "Home", icon: "⌂" },
  { id: "Reels", icon: "▶" },
  { id: "Groups", icon: "◎" },
  { id: "Alerts", icon: "♧" },
  { id: "Profile", icon: "●" }
];

export default function App() {
  const [active, setActive] = useState("Home");
  const [search, setSearch] = useState("");

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

      <View style={styles.header}>
        <Text style={styles.logo}>bido</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerButton}>
            <Text style={styles.headerIcon}>＋</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerButton}>
            <Text style={styles.headerIcon}>⌕</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerButton}>
            <Text style={styles.headerIcon}>✉</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search BIDO..."
          placeholderTextColor={COLORS.muted}
          style={styles.searchInput}
        />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {active === "Home" && (
          <>
            <Text style={styles.sectionTitle}>Stories</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <Story name="Your story" add />
              <Story name="Alex" />
              <Story name="Sarah" />
              <Story name="David" />
              <Story name="Maya" />
            </ScrollView>

            <View style={styles.createPost}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>B</Text>
              </View>
              <Text style={styles.postPlaceholder}>What's happening?</Text>
              <Text style={styles.photoIcon}>▧</Text>
            </View>

            <Post
              name="BIDO Community"
              username="@bido"
              time="Just now"
              message="Welcome to BIDO! A new place to connect, share moments and discover people around the world. 🌍"
              likes="245"
              comments="38"
            />

            <Post
              name="Discover Africa"
              username="@discoverafrica"
              time="2 hours ago"
              message="Every story matters. Every connection brings us closer. Welcome to our community!"
              likes="128"
              comments="16"
            />
          </>
        )}

        {active === "Reels" && (
          <View style={styles.emptyState}>
            <Text style={styles.bigIcon}>▶</Text>
            <Text style={styles.sectionTitle}>BIDO Reels</Text>
            <Text style={styles.muted}>Short videos from your community.</Text>
          </View>
        )}

        {active === "Groups" && (
          <>
            <Text style={styles.sectionTitle}>Discover Groups</Text>
            <TouchableOpacity style={styles.createGroup}>
              <Text style={styles.createGroupText}>＋  Create a Group</Text>
            </TouchableOpacity>
            <Group name="BIDO Community" members="12.5K members" />
            <Group name="African Creators" members="8.2K members" />
            <Group name="Technology & Ideas" members="4.6K members" />
          </>
        )}

        {active === "Alerts" && (
          <View>
            <Text style={styles.sectionTitle}>Notifications</Text>
            <Notification text="Welcome to BIDO! Your community starts here." />
            <Notification text="Discover new people and groups on BIDO." />
          </View>
        )}

        {active === "Profile" && (
          <View style={styles.profile}>
            <View style={styles.profileCover}>
              <Text style={styles.profileCoverText}>BIDO</Text>
            </View>
            <View style={styles.profileAvatar}>
              <Text style={styles.profileAvatarText}>B</Text>
            </View>
            <Text style={styles.profileName}>Your Name</Text>
            <Text style={styles.muted}>@yourusername</Text>
            <Text style={styles.bio}>Welcome to my BIDO profile.</Text>

            <View style={styles.stats}>
              <Stat number="0" label="Posts" />
              <Stat number="0" label="Followers" />
              <Stat number="0" label="Following" />
            </View>

            <TouchableOpacity style={styles.editButton}>
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      <View style={styles.bottomNav}>
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab.id}
            style={styles.navItem}
            onPress={() => setActive(tab.id)}
          >
            <Text style={[
              styles.navIcon,
              active === tab.id && styles.activeNav
            ]}>
              {tab.icon}
            </Text>
            <Text style={[
              styles.navLabel,
              active === tab.id && styles.activeNav
            ]}>
              {tab.id}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function Story({ name, add }) {
  return (
    <TouchableOpacity style={styles.story}>
      <View style={[styles.storyCircle, add && styles.addStory]}>
        <Text style={styles.storySymbol}>{add ? "+" : name[0]}</Text>
      </View>
      <Text style={styles.storyName}>{name}</Text>
    </TouchableOpacity>
  );
}

function Post({ name, username, time, message, likes, comments }) {
  return (
    <View style={styles.postCard}>
      <View style={styles.postHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{name[0]}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.postName}>{name}</Text>
          <Text style={styles.muted}>{username} · {time}</Text>
        </View>
        <Text style={styles.more}>•••</Text>
      </View>

      <Text style={styles.postMessage}>{message}</Text>

      <View style={styles.postActions}>
        <Text style={styles.actionText}>♡ {likes}</Text>
        <Text style={styles.actionText}>▢ {comments}</Text>
        <Text style={styles.actionText}>↗ Share</Text>
      </View>
    </View>
  );
}

function Group({ name, members }) {
  return (
    <View style={styles.groupCard}>
      <View style={styles.groupIcon}>
        <Text style={styles.groupIconText}>◎</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.postName}>{name}</Text>
        <Text style={styles.muted}>{members}</Text>
      </View>
      <TouchableOpacity style={styles.joinButton}>
        <Text style={styles.joinText}>Join</Text>
      </TouchableOpacity>
    </View>
  );
}

function Notification({ text }) {
  return (
    <View style={styles.notification}>
      <Text style={styles.notificationIcon}>♧</Text>
      <Text style={styles.notificationText}>{text}</Text>
    </View>
  );
}

function Stat({ number, label }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statNumber}>{number}</Text>
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg
  },
  header: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  logo: {
    color: COLORS.accent,
    fontSize: 32,
    fontWeight: "900",
    letterSpacing: -1
  },
  headerActions: {
    flexDirection: "row",
    gap: 10
  },
  headerButton: {
    backgroundColor: COLORS.card,
    width: 38,
    height: 38,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center"
  },
  headerIcon: {
    color: COLORS.text,
    fontSize: 21
  },
  searchBox: {
    marginHorizontal: 16,
    marginBottom: 15,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    paddingHorizontal: 13,
    height: 43,
    flexDirection: "row",
    alignItems: "center"
  },
  searchIcon: {
    color: COLORS.muted,
    fontSize: 23
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    paddingLeft: 10
  },
  content: {
    flex: 1,
    paddingHorizontal: 15
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: "800",
    marginBottom: 15,
    marginTop: 8
  },
  story: {
    alignItems: "center",
    marginRight: 17,
    marginBottom: 18
  },
  storyCircle: {
    width: 61,
    height: 61,
    borderRadius: 32,
    backgroundColor: COLORS.card,
    borderWidth: 2,
    borderColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center"
  },
  addStory: {
    borderColor: COLORS.line
  },
  storySymbol: {
    color: COLORS.text,
    fontSize: 23,
    fontWeight: "700"
  },
  storyName: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 6
  },
  createPost: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.card,
    padding: 12,
    borderRadius: 14,
    marginBottom: 15
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 22,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center"
  },
  avatarText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 17
  },
  postPlaceholder: {
    color: COLORS.muted,
    flex: 1,
    marginLeft: 12
  },
  photoIcon: {
    color: "#43C98B",
    fontSize: 23
  },
  postCard: {
    backgroundColor: COLORS.card,
    borderRadius: 15,
    padding: 14,
    marginBottom: 14
  },
  postHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  postName: {
    color: COLORS.text,
    fontWeight: "700",
    fontSize: 14
  },
  muted: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 3
  },
  more: {
    color: COLORS.muted,
    fontSize: 19
  },
  postMessage: {
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 22,
    marginTop: 15,
    marginBottom: 15
  },
  postActions: {
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    paddingTop: 13,
    flexDirection: "row",
    justifyContent: "space-between"
  },
  actionText: {
    color: COLORS.muted,
    fontSize: 13
  },
  bottomNav: {
    height: 66,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    backgroundColor: COLORS.bg,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center"
  },
  navItem: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1
  },
  navIcon: {
    color: COLORS.muted,
    fontSize: 21
  },
  navLabel: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 4
  },
  activeNav: {
    color: COLORS.accent,
    fontWeight: "800"
  },
  emptyState: {
    flex: 1,
    minHeight: 350,
    alignItems: "center",
    justifyContent: "center"
  },
  bigIcon: {
    color: COLORS.accent,
    fontSize: 55,
    marginBottom: 15
  },
  createGroup: {
    backgroundColor: COLORS.accent,
    padding: 14,
    borderRadius: 12,
    marginBottom: 15
  },
  createGroupText: {
    color: "#FFFFFF",
    textAlign: "center",
    fontWeight: "800"
  },
  groupCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.card,
    padding: 13,
    borderRadius: 14,
    marginBottom: 12,
    gap: 12
  },
  groupIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#292244",
    alignItems: "center",
    justifyContent: "center"
  },
  groupIconText: {
    color: COLORS.accent,
    fontSize: 25
  },
  joinButton: {
    backgroundColor: "#292244",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 9
  },
  joinText: {
    color: COLORS.accent,
    fontWeight: "700"
  },
  notification: {
    flexDirection: "row",
    backgroundColor: COLORS.card,
    padding: 15,
    borderRadius: 13,
    marginBottom: 10,
    alignItems: "center",
    gap: 12
  },
  notificationIcon: {
    color: COLORS.accent,
    fontSize: 24
  },
  notificationText: {
    color: COLORS.text,
    flex: 1,
    lineHeight: 20
  },
  profile: {
    alignItems: "center",
    paddingBottom: 30
  },
  profileCover: {
    width: "100%",
    height: 135,
    borderRadius: 15,
    backgroundColor: "#292244",
    alignItems: "center",
    justifyContent: "center"
  },
  profileCoverText: {
    color: COLORS.accent,
    fontSize: 35,
    fontWeight: "900"
  },
  profileAvatar: {
    width: 88,
    height: 88,
    borderRadius: 45,
    backgroundColor: COLORS.accent,
    borderWidth: 5,
    borderColor: COLORS.bg,
    marginTop: -43,
    alignItems: "center",
    justifyContent: "center"
  },
  profileAvatarText: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "900"
  },
  profileName: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: "800",
    marginTop: 8
  },
  bio: {
    color: COLORS.muted,
    marginTop: 12
  },
  stats: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    marginTop: 25,
    marginBottom: 20
  },
  stat: {
    alignItems: "center"
  },
  statNumber: {
    color: COLORS.text,
    fontWeight: "800",
    fontSize: 18
  },
  editButton: {
    backgroundColor: COLORS.accent,
    width: "100%",
    padding: 13,
    borderRadius: 12
  },
  editButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    textAlign: "center"
  }
});

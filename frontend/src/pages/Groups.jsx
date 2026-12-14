import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { groupApi } from "../api/services";
import { CreateGroupForm, JoinGroupForm } from "../components/GroupForms";
import { EmptyState, ErrorState, Skeleton } from "../components/states";
import { Avatar, Button, Card, Modal, PageHeader } from "../components/ui";

const TYPES = { TRIP: "Trip", FLAT: "Flat", FRIENDS: "Friends" };

export default function Groups() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState(null);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null);

  const load = useCallback(() => {
    setError("");
    groupApi
      .list()
      .then(setGroups)
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  useEffect(load, [load]);

  const openGroup = (group) => navigate(`/groups/${group.id}`);

  const renderList = () => {
    if (error) return <ErrorState message={error} onRetry={load} />;
    if (!groups) return <Skeleton />;
    if (groups.length === 0) {
      return (
        <EmptyState
          title="No groups yet"
          message="Start one for your next trip or your flat, then share the join code."
          action={
            <Button onClick={() => setModal("create")}>Create group</Button>
          }
        />
      );
    }
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((group) => (
          <Link key={group.id} to={`/groups/${group.id}`} className="group">
            <Card className="h-full transition group-hover:border-brand">
              <h2 className="text-xl font-extrabold">{group.name}</h2>
              <p className="text-sm text-muted">
                {TYPES[group.type]}, {group.members.length}{" "}
                {group.members.length === 1 ? "member" : "members"}
              </p>
              <div className="mt-4 flex -space-x-2">
                {group.members.slice(0, 5).map((member) => (
                  <Avatar
                    key={member.id}
                    name={member.name}
                    className="ring-2 ring-surface"
                  />
                ))}
              </div>
            </Card>
          </Link>
        ))}
      </div>
    );
  };

  return (
    <>
      <PageHeader
        title="Groups"
        actions={
          <>
            <Button variant="secondary" onClick={() => setModal("join")}>
              Join with code
            </Button>
            <Button onClick={() => setModal("create")}>Create group</Button>
          </>
        }
      />
      {renderList()}

      <Modal
        open={modal === "create"}
        onClose={() => setModal(null)}
        title="Create group"
      >
        <CreateGroupForm onDone={openGroup} />
      </Modal>
      <Modal
        open={modal === "join"}
        onClose={() => setModal(null)}
        title="Join a group"
      >
        <JoinGroupForm onDone={openGroup} />
      </Modal>
    </>
  );
}

CREATE TABLE IF NOT EXISTS resource_index_records (
    resource_id text PRIMARY KEY,
    resource_type text NOT NULL,
    record_json jsonb NOT NULL,
    listed boolean NOT NULL DEFAULT true
);
CREATE INDEX IF NOT EXISTS listed_resource_types ON resource_index_records(resource_type) WHERE listed;
CREATE TABLE IF NOT EXISTS resource_aliases (
    alias text NOT NULL,
    language text NOT NULL,
    resource_id text NOT NULL REFERENCES resource_index_records,
    PRIMARY KEY (alias, language, resource_id)
);
CREATE INDEX IF NOT EXISTS aliases_by_resource ON resource_aliases(resource_id);
CREATE TABLE IF NOT EXISTS comments (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    resource_id text NOT NULL REFERENCES resource_index_records,
    nickname text NOT NULL DEFAULT '',
    body text NOT NULL CHECK (length(body) BETWEEN 1 AND 2000),
    created_at timestamptz NOT NULL DEFAULT now(),
    status text NOT NULL CHECK (status IN ('published','pending','hidden')),
    visitor_key text NOT NULL,
    quote text NOT NULL DEFAULT '',
    language text NOT NULL DEFAULT '',
    revision text NOT NULL DEFAULT '',
    anchor text NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS public_comments ON comments(resource_id, created_at) WHERE status='published';
CREATE INDEX IF NOT EXISTS recent_comments ON comments(visitor_key, created_at);

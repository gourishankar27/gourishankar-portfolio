"""Generate the ADA portfolio examples from the isolated release test harness.

Run with the pinned ADA checkout's test environment. Does not use a personal
database, a server port or a model. Stdout contains only allowlisted fixture fields.
"""

import json
import os
import socket
from pathlib import Path
from tempfile import TemporaryDirectory
from uuid import uuid4

import pytest
from ada.providers import Completion, ProviderError
from release_demo import guard, owner
from test_document_api import upload
from test_memory import add, note, scope
from test_retrieval import chat, conversation_scope

examples = [
    (
        "Seedlings",
        "Where should I order seedlings and when do orders close?",
        "Order seedlings from the local nursery.",
        "Seedling orders close on Friday at noon.",
        "Seedlings",
        "supplier",
        "the local nursery",
        "decision",
        "Order from the local nursery. [M1]",
        "Orders close on Friday at noon. [D1]",
    ),
    (
        "Raised bed",
        "How big is the raised bed and how far apart should the plants be?",
        "The raised bed measures 2.4 by 1.2 metres.",
        "Space the plants in the raised bed 30 cm apart.",
        "Raised bed",
        "size",
        "2.4 by 1.2 metres",
        "fact",
        "Your raised bed measures 2.4 by 1.2 metres. [M1]",
        "Leave 30 cm between plants. [D1]",
    ),
]


def record(h, example, memory, documents):
    name, question, saved, passage, subject, predicate, value, kind, first, second = (
        example
    )
    cid, sid = conversation_scope(h)
    claim = add(
        h,
        sid,
        note(h, sid, saved),
        subject=subject,
        predicate=predicate,
        value=value,
        kind=kind,
    )
    assert claim.status_code == 201
    doc = upload(h, sid, passage.encode(), filename="garden.md")
    assert doc.status_code == 201
    outside = "Seedlings and raised bed plants belong to a different project."
    assert (
        upload(
            h, scope(h, name="Other " + str(uuid4())[:8]), outside.encode()
        ).status_code
        == 201
    )

    calls = []

    def answer(messages):
        calls.append(True)
        context = json.dumps(messages, ensure_ascii=False)
        assert outside not in context
        assert (saved in context) == memory
        assert (passage in context) == (memory and documents)
        text = (
            first
            if saved in context
            else "I don’t have any garden details in this request."
        )
        if passage in context:
            text += " " + second
        elif saved in context:
            text += " I need your garden notes to check the rest."
        return Completion(text, "test", 1, 1)

    h["provider"].complete = answer
    rid = str(uuid4())

    def ask():
        reply = chat(h, cid, question, rid, use_memory=memory, use_documents=documents)
        assert reply.status_code == 200, reply.status_code
        return reply.json()

    # Replay the first question through a failure before normal completion.
    fail_first = name == "Seedlings" and documents
    if fail_first:

        def timeout(messages):
            raise ProviderError("provider_timeout")

        h["provider"].complete = timeout
        response = chat(
            h, cid, question, rid, use_memory=memory, use_documents=documents
        )
        assert response.status_code == 502
        h["provider"].complete = answer
    data = ask()
    assert data["attempt"] == (2 if fail_first else 1)
    assert data == ask() and len(calls) == 1
    assert not data["citation_warnings"]
    assert len(data["citations"]) == int(memory)
    assert len(data["document_citations"]) == int(memory and documents)
    refs = []
    for item in data["citations"] + data["document_citations"]:
        evidence = item["evidence"]
        quote = evidence["quote"]
        label = item["label"]
        assert label in ("M1", "D1") and quote == (saved if label == "M1" else passage)
        assert [evidence["span_start"], evidence["span_end"]] == [0, len(quote)]
        refs.append({"label": label, "quote": quote, "start": 0, "end": len(quote)})
    return {
        "memory": memory,
        "documents": documents,
        "answer": data["response"],
        "sources": refs,
    }


def main():
    with (
        TemporaryDirectory(prefix="garden-fixture-") as t,
        pytest.MonkeyPatch.context() as mp,
    ):
        mp.chdir(t)
        for name in list(os.environ):
            if name.startswith("ADA_"):
                mp.delenv(name)
        mp.setattr(socket, "getaddrinfo", guard)
        mp.setattr(socket, "create_connection", guard)
        with owner(Path(t), mp) as h:
            result = [
                {
                    "name": e[0],
                    "question": e[1],
                    "runs": [
                        record(h, e, m, d)
                        for m, d in [(True, True), (True, False), (False, False)]
                    ],
                }
                for e in examples
            ]
    assert all(
        r["answer"] and len(r["answer"]) < 180 for e in result for r in e["runs"]
    )
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable Python assertions to verify replay data.")
    main()

"use client";

import { useCallback } from "react";

import { ThActionsKeys } from "@/preferences/models";

import { useAppDispatch, useAppSelector, useAppStore } from "@/lib/hooks";
import { setActionOpen } from "@/lib/actionsReducer";
import { setReadAloudActive, setReadAloudLayout } from "@/lib/readAloudPlayerReducer";

export const useReadAloudState = () => {
  const profile = useAppSelector(state => state.reader.profile);
  const isActive = useAppSelector(state => state.readAloudPlayer.isActive);
  const isExpanded = useAppSelector(state => profile ? !!state.actions.keys[profile][ThActionsKeys.readAloud]?.isOpen : false);
  const store = useAppStore();
  const dispatch = useAppDispatch();

  const setExpanded = useCallback((value: boolean) => {
    if (profile) {
      dispatch(setActionOpen({ key: ThActionsKeys.readAloud, isOpen: value, profile }));
    }
  }, [dispatch, profile]);

  // Reads the store when called so that it stays stable for unmount cleanups
  const setActive = useCallback((value: boolean) => {
    const state = store.getState();
    if (value) {
      dispatch(setReadAloudActive(true));
      if (state.readAloudPlayer.layout === "expanded") setExpanded(true);
    } else {
      const wasExpanded = profile ? !!state.actions.keys[profile][ThActionsKeys.readAloud]?.isOpen : false;
      dispatch(setReadAloudLayout(wasExpanded ? "expanded" : "mini"));
      setExpanded(false);
      dispatch(setReadAloudActive(false));
    }
  }, [store, dispatch, setExpanded, profile]);

  const toggleActive = useCallback(() => {
    setActive(!store.getState().readAloudPlayer.isActive);
  }, [store, setActive]);

  return {
    isActive,
    isExpanded,
    setActive,
    setExpanded,
    toggleActive
  };
};

import Amplify, { API, graphqlOperation } from 'aws-amplify';
import { withAuthenticator } from 'aws-amplify-react';
import React, { useEffect, useReducer } from 'react';
import { Button, Col, Container, Form, Row, Table } from 'react-bootstrap';

import './App.css';
import awsConfig from './aws-exports';
import { createRestaurant } from './graphql/mutations';
import { listRestaurants } from './graphql/queries';
import { onCreateRestaurant } from './graphql/subscriptions';

Amplify.configure({
  ...awsConfig,
  aws_appsync_authenticationType: 'AMAZON_COGNITO_USER_POOLS'
});

type Restaurant = {
  name: string;
  description: string;
  city: string;
};

type AppState = {
  restaurants: Restaurant[];
  formData: Restaurant;
};

type Action =
  | { type: 'QUERY'; payload: Restaurant[] }
  | { type: 'SUBSCRIPTION'; payload: Restaurant }
  | { type: 'SET_FORM_DATA'; payload: { [field: string]: string } };

const initialState: AppState = {
  restaurants: [],
  formData: { name: '', city: '', description: '' },
};

const reducer = (state: AppState, action: Action) => {
  switch (action.type) {
    case 'QUERY':
      return { ...state, restaurants: action.payload };
    case 'SUBSCRIPTION':
      // Check if item already exists to avoid duplicates
      return { ...state, restaurants: [...state.restaurants, action.payload] };
    case 'SET_FORM_DATA':
      return { ...state, formData: { ...state.formData, ...action.payload } };
    default:
      return state;
  }
};

const App: React.FC = () => {
  const [state, dispatch] = useReducer(reducer, initialState);

  const createNewRestaurant = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    const { name, description, city } = state.formData;
    if (!name || !description || !city) return;

    try {
      await API.graphql(graphqlOperation(createRestaurant, { input: { name, description, city } }));
      dispatch({ type: 'SET_FORM_DATA', payload: { name: '', description: '', city: '' } });
    } catch (error) {
      console.error("Error creating restaurant:", error);
    }
  };

  useEffect(() => {
    getRestaurantList();

    const subscription = (API.graphql({
      query: onCreateRestaurant,
      authMode: 'AMAZON_COGNITO_USER_POOLS' as any
    }) as any).subscribe({
      next: (eventData: any) => {
        // DEBUG: Check console to see if data actually arrives here
        console.log("✅ Subscription received:", eventData);
        const payload = eventData.value.data.onCreateRestaurant;
        dispatch({ type: 'SUBSCRIPTION', payload });
      },
      error: (err: any) => {
        console.error("❌ Subscription Error:", err);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const getRestaurantList = async () => {
    try {
      const response = await API.graphql(graphqlOperation(listRestaurants)) as any;
      dispatch({
        type: 'QUERY',
        payload: response.data.listRestaurants.items,
      });
    } catch (error) {
      console.error("Error fetching restaurants:", error);
    }
  };

  const handleChange = (e: any) =>
    dispatch({ type: 'SET_FORM_DATA', payload: { [e.target.name]: e.target.value } });

  return (
    <div className="App">
      <Container>
        <Row className="mt-3">
          <Col md={4}>
            <Form onSubmit={createNewRestaurant}>
              <Form.Group controlId="formDataName"><Form.Control onChange={handleChange} value={state.formData.name} name="name" placeholder="Name" /></Form.Group>
              <Form.Group controlId="formDataDescription"><Form.Control onChange={handleChange} value={state.formData.description} name="description" placeholder="Description" /></Form.Group>
              <Form.Group controlId="formDataCity"><Form.Control onChange={handleChange} value={state.formData.city} name="city" placeholder="City" /></Form.Group>
              <Button type="submit">Add New Restaurant</Button>
            </Form>
          </Col>
        </Row>
        <Row className="my-3">
          <Col>
            <Table striped bordered hover>
              <thead><tr><th>Name</th><th>Description</th><th>City</th></tr></thead>
              <tbody>
                {state.restaurants.map((r, i) => (
                  <tr key={i}><td>{r.name}</td><td>{r.description}</td><td>{r.city}</td></tr>
                ))}
              </tbody>
            </Table>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default withAuthenticator(App);